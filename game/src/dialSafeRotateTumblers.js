// The rotating dial safe: three tumblers, each a number from one to twenty, turned in the order the
// salt ledger gives them. The dial has a real angle so the needle on the door face follows the turn.

/** How many tumblers the dial safe wants. */
export const DIAL_TUMBLERS = 3;

/** The highest number on the dial ring. */
export const DIAL_MAX_NUMBER = 20;

/** The dial's state: the numbers turned so far and the needle angle in degrees. */
export function createDialState() {
  return { numbers: [], needleDegrees: 0, lastVerdict: null };
}

/** Turn the dial to a number and let the tumbler fall into place. */
export function turnDialToNumber(dial, number) {
  const value = Math.round(Number(number));
  if (!Number.isInteger(value) || value < 1 || value > DIAL_MAX_NUMBER) return dial;
  if (dial.numbers.length >= DIAL_TUMBLERS) return dial;
  dial.numbers.push(value);
  dial.needleDegrees = ((value - 1) / DIAL_MAX_NUMBER) * 360;
  dial.lastVerdict = null;
  return dial;
}

/** Start the ring over. */
export function resetDial(dial) {
  dial.numbers = [];
  dial.needleDegrees = 0;
  dial.lastVerdict = null;
  return dial;
}

/** Compare the turned numbers with the combination the mechanism holds. */
export function evaluateDialCombo(dial, combo) {
  const entered = dial.numbers.join(' ');
  const expected = combo.join(' ');
  const ok = dial.numbers.length === DIAL_TUMBLERS && entered === expected;
  return {
    ok,
    entered,
    expected,
    complete: dial.numbers.length === DIAL_TUMBLERS,
    message: ok ? 'The tumblers drop and the dial safe opens.' : 'The tumblers spring back and the water climbs.',
  };
}

/** The dial's window, such as "15 · 9 · _". */
export function dialReadout(dial) {
  const shown = dial.numbers.map(String);
  while (shown.length < DIAL_TUMBLERS) shown.push('_');
  return shown.join(' · ');
}

/** The needle angle in radians, for the renderer. */
export function needleRadians(dial) {
  return (dial.needleDegrees * Math.PI) / 180;
}
