// The room's sounds, made with WebAudio and nothing else: a keypad click, a bolt sliding, a clue
// chime, the tide swelling, a wrong answer's dull thud and the hatch's rising chord.

/** The sound engine, built on the first gesture so a browser never blocks it. */
export function createSoundEngine() {
  let context = null;
  let master = null;
  let muted = false;

  /** Open the audio graph on the first click. */
  function ensureContext() {
    if (context) return context;
    const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
    master = context.createGain();
    master.gain.value = 0.24;
    master.connect(context.destination);
    return context;
  }

  /** A single tone with a soft attack and a short life. */
  function tone(frequency, seconds, type = 'sine', gain = 0.6, slideTo = null) {
    const audio = ensureContext();
    if (!audio || muted) return;
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    if (slideTo !== null) oscillator.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + seconds);
    envelope.gain.setValueAtTime(0.0001, audio.currentTime);
    envelope.gain.exponentialRampToValueAtTime(gain, audio.currentTime + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + seconds);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start();
    oscillator.stop(audio.currentTime + seconds + 0.02);
  }

  /** A short burst of filtered noise, for water and for the chain. */
  function noise(seconds, gain = 0.4, filterHz = 900) {
    const audio = ensureContext();
    if (!audio || muted) return;
    const frames = Math.floor(audio.sampleRate * seconds);
    const buffer = audio.createBuffer(1, frames, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < frames; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / frames);
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterHz;
    const envelope = audio.createGain();
    envelope.gain.value = gain;
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    source.start();
  }

  return {
    keypadClick() {
      tone(880, 0.07, 'square', 0.25);
    },
    keypadRefuse() {
      tone(180, 0.24, 'sawtooth', 0.3, 90);
      noise(0.2, 0.2, 500);
    },
    boltSlide() {
      noise(0.35, 0.35, 1400);
      tone(220, 0.3, 'triangle', 0.4, 320);
    },
    clueChime() {
      tone(1046, 0.18, 'sine', 0.3);
      window.setTimeout(() => tone(1568, 0.24, 'sine', 0.24), 90);
    },
    tideSwell() {
      noise(0.9, 0.3, 420);
      tone(110, 0.8, 'sine', 0.25, 70);
    },
    toolLift() {
      tone(520, 0.1, 'triangle', 0.24);
      tone(780, 0.12, 'sine', 0.18);
    },
    hatchOpen() {
      [523, 659, 784, 1046].forEach((frequency, index) => {
        window.setTimeout(() => tone(frequency, 0.6, 'sine', 0.28), index * 130);
      });
      noise(0.5, 0.2, 2200);
    },
    drown() {
      noise(1.6, 0.4, 260);
      tone(140, 1.4, 'sine', 0.3, 48);
    },
    hint() {
      tone(660, 0.14, 'sine', 0.2);
      window.setTimeout(() => tone(880, 0.2, 'sine', 0.16), 110);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.24;
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
