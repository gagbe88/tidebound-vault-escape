// The brass keypad and the four digit cipher behind it. The keypad only holds four digits, the first
// two come from the painted wave and the last two from the salt scrawl under the UV torch, so the
// player can punch a code they half know and see exactly which half is missing.

export const KEYPAD_DIGITS = 4;

export function createKeypadEntry() {
  return { digits: [], lastVerdict: null };
}

export function pressKeypadDigit(entry, digit) {
  const value = Number(digit);
  if (!Number.isInteger(value) || value < 0 || value > 9) return entry;
  if (entry.digits.length >= KEYPAD_DIGITS) return entry;
  entry.digits.push(value);
  entry.lastVerdict = null;
  return entry;
}

export function clearKeypadEntry(entry) {
  entry.digits = [];
  entry.lastVerdict = null;
  return entry;
}

export function backspaceKeypadEntry(entry) {
  entry.digits.pop();
  entry.lastVerdict = null;
  return entry;
}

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

export function keypadDisplayCode(entry) {
  const typed = entry.digits.map(String);
  while (typed.length < KEYPAD_DIGITS) typed.push('_');
  return typed.join(' ');
}

export function keypadLearningCaption(knownParts) {
  const prefix = knownParts.includes('keypad-prefix') ? 'painted wave read' : 'painted wave unread';
  const suffix = knownParts.includes('keypad-suffix') ? 'salt scrawl read' : 'salt scrawl unread';
  return `${prefix} · ${suffix}`;
}
