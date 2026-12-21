// The brass keypad and the four digit cipher behind it. The keypad only holds four digits, the first
// two come from the painted wave and the last two from the salt scrawl under the UV torch, so the
// player can punch a code they half know and see exactly which half is missing.

/** How many digits the brass keypad takes. */
export const KEYPAD_DIGITS = 4;

/** The keypad's own little state: what has been punched and what the last attempt said. */
export function createKeypadEntry() {
  return { digits: [], lastVerdict: null };
}

/** Punch one digit, ignoring anything past the fourth. */
export function pressKeypadDigit(entry, digit) {
  const value = Number(digit);
  if (!Number.isInteger(value) || value < 0 || value > 9) return entry;
  if (entry.digits.length >= KEYPAD_DIGITS) return entry;
  entry.digits.push(value);
  entry.lastVerdict = null;
  return entry;
}

/** Wipe the keypad back to empty. */
export function clearKeypadEntry(entry) {
  entry.digits = [];
  entry.lastVerdict = null;
  return entry;
}

/** Remove the last punched digit. */
export function backspaceKeypadEntry(entry) {
  entry.digits.pop();
  entry.lastVerdict = null;
  return entry;
}

/** Compare what was punched with the answer the mechanism holds. */
export function evaluateKeypadCode(entry, answer) {
  const entered = entry.digits.join('');
  const expected = answer.join('');
  const ok = entry.digits.length === KEYPAD_DIGITS && entered === expected;
  return {
    ok,
    entered,
    expected,
    complete: entry.digits.length === KEYPAD_DIGITS,
    message: ok ? 'The brass keypad accepts the cipher.' : 'The keypad refuses the cipher and the tide leans in.',
  };
}

/** The digits the player has learned, with blanks for the rest, such as "4 0 _ _". */
export function knownCipherParts(knownParts, answer) {
  const prefix = knownParts.includes('keypad-prefix');
  const suffix = knownParts.includes('keypad-suffix');
  return answer
    .map((digit, index) => {
      if (index < 2) return prefix ? String(digit) : '_';
      return suffix ? String(digit) : '_';
    })
    .join(' ');
}

/** What the keypad's little glass window shows while the player types. */
export function keypadDisplayCode(entry) {
  const typed = entry.digits.map(String);
  while (typed.length < KEYPAD_DIGITS) typed.push('_');
  return typed.join(' ');
}

/** The caption under the keypad, naming the two clue halves that fill it. */
export function keypadLearningCaption(knownParts) {
  const prefix = knownParts.includes('keypad-prefix') ? 'painted wave read' : 'painted wave unread';
  const suffix = knownParts.includes('keypad-suffix') ? 'salt scrawl read' : 'salt scrawl unread';
  return `${prefix} · ${suffix}`;
}
