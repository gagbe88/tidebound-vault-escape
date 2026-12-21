// The flooded grate in the floor. It is the way the sea gets in, and the brass magnet can fish a
// drowned clue card back out of it, which is the honest counter to a tide that swallowed a clue.

import { tideHeightAt } from './tideHeights24FloodingRoom.js';

export function grateState(notch) {
  const row = tideHeightAt(notch);
  const submerged = notch >= 6;
  return {
    submerged,
    note: submerged ? `The grate is under ${row.label.split('· ')[1]} and still pushing water up.` : 'The grate is dry and ticking.',
  };
}

export function holdsMagnet(inventory) {
  return inventory.some((tool) => tool.kind === 'magnet');
}

export function magnetRecoverClue(inventory, drownedClue) {
  if (!holdsMagnet(inventory)) {
    return { ok: false, clue: null, message: 'The card is out of reach. A brass magnet on a cord would fish it back.' };
  }
  if (!drownedClue) {
    return { ok: false, clue: null, message: 'The magnet comes up with weed and nothing else.' };
  }
  return { ok: true, clue: drownedClue, message: `The magnet brings up ${drownedClue.title}, soaked but legible.` };
}

export function drainLine(notch) {
  return notch >= 6 ? 'The grate gurgles under the water.' : 'The grate ticks, dry and patient.';
}
