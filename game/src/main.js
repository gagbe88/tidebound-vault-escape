// The boot and the loop. It owns the canvas, the screen the player is on, the one escape state and
// the pointer and keyboard that drive it. Every click becomes an action on the state machine, and
// every frame redraws the room or the panel that state is showing.

import { STAGE } from './artPaletteBrassTeal.js';
import { createEscapeState, applyAction, readHud, restartEscape } from './roomSimulationStateMachine.js';
import { drawRoomScene } from './roomSceneRenderer.js';
import { drawHud } from './interfaceHudOverlay.js';
import { drawChamberMapPanel, drawClueJournalPanel, drawEndingOverlay, endingButtonRects } from './panelsChamberMapAndJournal.js';
import { drawCloseUpPanel } from './vaultDoorCloseUp.js';
import {
  actionForRoomPoint,
  actionForHudPoint,
  actionForCloseUpPoint,
  actionForKey,
  hoverIdForPoint,
  pointInRect,
} from './inputPointerAndKeyboard.js';
import { createSoundEngine } from './soundWebAudioChimes.js';
import { buildScreenshotState } from './screenshotDirector.js';

const canvas = document.getElementById('vault');
const context = canvas.getContext('2d', { alpha: false });
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const stagedShot = shotName ? buildScreenshotState(shotName) : null;

let state = stagedShot ? stagedShot.state : createEscapeState(Number(params.get('escape') ?? '37'));
let screen = stagedShot ? stagedShot.screen : 'room';
let clockSeconds = stagedShot ? stagedShot.clockSeconds : 0;
let hoveredId = stagedShot ? stagedShot.hoveredId : null;
const frozen = Boolean(stagedShot);
const sound = createSoundEngine();
let lastFrame = 0;

/** Fit the 1280 by 800 stage into the window without distorting it. */
function fitCanvas() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
  canvas.width = Math.round(STAGE.width * ratio);
  canvas.height = Math.round(STAGE.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.imageSmoothingEnabled = true;
}

/** A pointer position in the stage's own coordinates. */
function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

/** Change screen, which is all the UI actions do. */
function setScreen(next) {
  if (next === 'closeup' || next === 'room' || next === 'map' || next === 'journal') screen = next;
  announce();
}

/** Run one action and keep the sound and the status line in step. */
function handleAction(action) {
  if (!action) return null;
  if (action.kind === 'ui') {
    setScreen(action.screen);
    return { ok: true };
  }
  if (action.kind === 'restart') {
    restart();
    return { ok: true };
  }
  const notchBefore = state.notch;
  const wasFinished = state.finished;
  const result = applyAction(state, action);
  if (state.notch > notchBefore) sound.tideSwell();
  if (result?.ok && action.kind === 'keypad-digit') sound.keypadClick();
  if (result?.ok && action.kind === 'dial-turn') sound.keypadClick();
  if (result?.ok && (action.kind === 'keypad-submit' || action.kind === 'dial-submit' || action.kind === 'hoist-pull')) sound.boltSlide();
  if (!result?.ok && (action.kind === 'keypad-submit' || action.kind === 'dial-submit')) sound.keypadRefuse();
  if (result?.ok && action.kind === 'take-tool') sound.toolLift();
  if (result?.ok && action.kind === 'inspect') sound.clueChime();
  if (result?.ok && action.kind === 'hint') sound.hint();
  if (!wasFinished && state.finished) {
    if (state.ending?.kind === 'escape') sound.hatchOpen();
    else sound.drown();
  }
  announce();
  return result;
}

/** Start a fresh escape, one number on from this one. */
function restart() {
  state = restartEscape(state);
  screen = 'room';
  clockSeconds = 0;
  hoveredId = null;
  announce();
}

/** Tell a screen reader what the room just said. */
function announce() {
  const hud = readHud(state);
  statusLine.textContent = `${hud.chamberLabel}. ${hud.objective} ${hud.message}`;
}

/** One click, routed by the screen it lands on. */
function onClick(event) {
  if (frozen) return;
  const point = stagePoint(event);
  if (state.finished && screen === 'room') {
    const button = endingButtonRects().find((rect) => pointInRect(rect, point.x, point.y));
    if (button && button.id === 'restart') restart();
    else if (button && button.id === 'map') setScreen('map');
    return;
  }
  let action = null;
  if (screen === 'room') {
    action = actionForHudPoint(state, point.x, point.y) ?? actionForRoomPoint(state, point.x, point.y);
  } else if (screen === 'closeup') {
    action = actionForCloseUpPoint(state, point.x, point.y);
  } else if (screen === 'map' || screen === 'journal') {
    action = { kind: 'ui', screen: 'room' };
  }
  handleAction(action);
}

/** The pointer moving, which only changes the hover ring. */
function onMove(event) {
  if (frozen) return;
  const point = stagePoint(event);
  hoveredId = hoverIdForPoint(state, screen, point.x, point.y);
  canvas.style.cursor = hoveredId ? 'pointer' : 'default';
}

/** Keys: the screen shortcuts, the keypad digits and the dial arrows. */
function onKey(event) {
  if (frozen) return;
  const key = event.key;
  if (key === 'r' || key === 'R') {
    restart();
    return;
  }
  const action = actionForKey(state, screen, key);
  if (action) {
    event.preventDefault();
    handleAction(action);
  }
}

/** Draw whatever screen the game is on. */
function draw() {
  const hud = readHud(state);
  if (screen === 'map') drawChamberMapPanel(context, state, hud);
  else if (screen === 'journal') drawClueJournalPanel(context, state, hud);
  else if (screen === 'closeup') drawCloseUpPanel(context, state, hud, clockSeconds, hoveredId);
  else {
    drawRoomScene(context, state, hud, clockSeconds);
    drawHud(context, state, hud, clockSeconds, hoveredId);
    if (state.finished) drawEndingOverlay(context, state, hud);
  }
}

/** The frame loop: the clock moves, the room ticks, the frame is drawn. */
function frame(now) {
  const dt = lastFrame === 0 ? 0 : Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  clockSeconds += dt;
  if (!frozen && !state.finished && (screen === 'room' || screen === 'closeup')) {
    const result = applyAction(state, { kind: 'tick', seconds: dt });
    if (result.ok === false && state.finished) {
      if (state.ending?.kind === 'escape') sound.hatchOpen();
      else sound.drown();
      announce();
    }
  }
  draw();
  window.requestAnimationFrame(frame);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);
canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);
announce();
draw();
window.requestAnimationFrame(frame);

// A small handle for the local tests: the real state, the real actions, the real screens.
window.tideboundGame = {
  get state() {
    return state;
  },
  get screen() {
    return screen;
  },
  get shot() {
    return shotName;
  },
  setScreen,
  handleAction,
  restart,
  readHud: () => readHud(state),
  hotspotAt: (x, y) => hoverIdForPoint(state, screen, x, y),
  stageShot: (name) => {
    const staged = buildScreenshotState(name);
    state = staged.state;
    screen = staged.screen;
    clockSeconds = staged.clockSeconds;
    hoveredId = staged.hoveredId;
    draw();
  },
  mute: () => sound.toggleMute(),
};
