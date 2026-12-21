// The hundred and forty four clue cards, twelve for each chamber. Four of a chamber's twelve teach
// a mechanism (the cipher prefix, the cipher suffix, the ring numbers, the pull count) and eight are
// scenery that a hurried player may mistake for a clue. Every card has a placement and a height in
// the room, so the rising tide can swallow it, and a few are written on bottles that float.

import { CHAMBERS } from './chambers12TideboundVault.js';
import { isSurfaceFlooded } from './tideHeights24FloodingRoom.js';
import { keypadCodeFor, dialComboFor, hoistPullsFor } from './mechanisms48PuzzleParts.js';

/** Where a clue card sits in the room, with the pixel height the tide has to reach to drown it. */
export const CLUE_PLACEMENTS = {
  'sea painting': { surfaceY: 300, floatable: false, hint: 'paint daubed on the sea painting' },
  'salt ledger': { surfaceY: 430, floatable: false, hint: 'ink gone brown in the salt ledger' },
  'chain plaque': { surfaceY: 400, floatable: false, hint: 'stamped into the chain plaque' },
  'wall scrawl': { surfaceY: 330, floatable: false, hint: 'a salt bloom on the wall, invisible in plain light' },
  'porthole rim': { surfaceY: 250, floatable: false, hint: 'scratched around a porthole rim' },
  'crate lid': { surfaceY: 650, floatable: true, hint: 'painted on a crate lid that floats' },
  bottle: { surfaceY: 640, floatable: true, hint: 'rolled inside a bottle that rides the water' },
  'chalk ring': { surfaceY: 350, floatable: false, hint: 'chalked on the brick above the door' },
  'lantern shade': { surfaceY: 280, floatable: false, hint: 'pricked into a lantern shade' },
  'anchor plaque': { surfaceY: 360, floatable: false, hint: 'cut into the anchor plaque' },
  'tide table': { surfaceY: 470, floatable: false, hint: 'ruled in the tide table' },
  'sump glass': { surfaceY: 300, floatable: false, hint: 'etched into the sump glass' },
  'pipe etching': { surfaceY: 380, floatable: false, hint: 'scratched along a steam pipe' },
  'desk blotter': { surfaceY: 500, floatable: false, hint: 'written backwards on the desk blotter' },
};

/** The four essential cards of a chamber, one per mechanism, each on a placement that suits it. */
const ESSENTIAL_PLACEMENTS = {
  keypad: 'sea painting',
  dial: 'salt ledger',
  hoist: 'chain plaque',
  scrawl: 'wall scrawl',
};

/** The eight scenery cards of a chamber, low ones first so the tide can take them early. */
const DECOY_PLACEMENTS = [
  'crate lid',
  'bottle',
  'tide table',
  'desk blotter',
  'pipe etching',
  'anchor plaque',
  'lantern shade',
  'porthole rim',
];

/** The decoy lines, each a small piece of vault business with a number in it that opens nothing. */
const DECOY_LINES = [
  (ordinal, slot) => `Salt casks counted ${ordinal * 3 + slot} on the ledger page, all empty.`,
  (ordinal, slot) => `A tide mark at ${2 + ((ordinal + slot) % 5)} hands, older than the door.`,
  (ordinal, slot) => `The cistern held ${40 + ordinal} barrels the winter the bell cracked.`,
  (ordinal, slot) => `A brass tally reads ${(ordinal * 7 + slot) % 90 + 10} and means nothing here.`,
  (ordinal, slot) => `Chalked names, ${3 + (slot % 4)} of them, and one crossed out twice.`,
  (ordinal, slot) => `The lantern was trimmed at ${5 + (ordinal % 6)} bells, never later.`,
  (ordinal, slot) => `A shipping note for ${12 + slot} fathoms of hemp, unsigned.`,
  (ordinal, slot) => `Someone scratched a tally of ${(ordinal * 11 + slot) % 40 + 4} days below the waterline.`,
];

/** Build the hundred and forty four cards. */
function buildClues() {
  const cards = [];
  for (const chamber of CHAMBERS) {
    const ordinal = chamber.ordinal;
    const cipher = keypadCodeFor(ordinal);
    const combo = dialComboFor(ordinal);
    const pulls = hoistPullsFor(ordinal);
    const essential = [
      {
        role: 'keypad',
        teaches: 'keypad-prefix',
        digits: cipher.slice(0, 2),
        title: 'The Painted Wave',
        text: `The painted wave curls twice before it breaks, in ${cipher[0]} and ${cipher[1]}: the first two digits of the cipher.`,
      },
      {
        role: 'dial',
        teaches: 'dial-combo',
        digits: combo,
        title: 'The Salt Ledger',
        text: `The ledger's last entry lists ${combo[0]}, then ${combo[1]}, then ${combo[2]}, each under a little brass ring.`,
      },
      {
        role: 'hoist',
        teaches: 'hoist-pulls',
        digits: [pulls],
        title: 'The Chain Plaque',
        text: `The plaque under the winch counts ${pulls} pulls and warns against a fourth.`,
      },
      {
        role: 'scrawl',
        teaches: 'keypad-suffix',
        digits: cipher.slice(2),
        title: 'The Salt Scrawl',
        text: `Under the torch the salt writes ${cipher[2]} then ${cipher[3]}: the last two digits of the cipher.`,
      },
    ];
    for (const card of essential) {
      const placement = ESSENTIAL_PLACEMENTS[card.role];
      const spot = CLUE_PLACEMENTS[placement];
      cards.push({
        id: `${chamber.id}-clue-${card.role}`,
        index: cards.length,
        chamberId: chamber.id,
        chamberOrdinal: ordinal,
        slot: cards.length % 12,
        placement,
        surfaceY: spot.surfaceY,
        floatable: spot.floatable,
        essential: true,
        teaches: card.teaches,
        digits: card.digits,
        title: card.title,
        text: card.text,
        hint: spot.hint,
      });
    }
    DECOY_PLACEMENTS.forEach((placement, position) => {
      const spot = CLUE_PLACEMENTS[placement];
      cards.push({
        id: `${chamber.id}-clue-scenery-${position + 1}`,
        index: cards.length,
        chamberId: chamber.id,
        chamberOrdinal: ordinal,
        slot: cards.length % 12,
        placement,
        surfaceY: spot.surfaceY,
        floatable: spot.floatable,
        essential: false,
        teaches: 'nothing',
        digits: [],
        title: `Scenery ${position + 1}`,
        text: DECOY_LINES[position](ordinal, position + 1),
        hint: spot.hint,
      });
    });
  }
  return cards;
}

/** All hundred and forty four clue cards, chamber by chamber. */
export const CLUES = buildClues();

/** How many clue cards are hidden in plain sight. */
export const CLUE_COUNT = CLUES.length;

/** The twelve cards of one chamber. */
export function cluesForChamber(chamberId) {
  return CLUES.filter((clue) => clue.chamberId === chamberId);
}

/** The four cards that teach a chamber's mechanisms. */
export function essentialCluesForChamber(chamberId) {
  return CLUES.filter((clue) => clue.chamberId === chamberId && clue.essential);
}

/** The card with a given id, or null. */
export function clueById(id) {
  return CLUES.find((clue) => clue.id === id) ?? null;
}

/** The card that teaches one part of a chamber's puzzle. */
export function clueTeaching(chamberId, part) {
  return CLUES.find((clue) => clue.chamberId === chamberId && clue.teaches === part) ?? null;
}

/** True when the water has not yet reached a card, or when the card floats. */
export function isClueReachable(clue, notch) {
  if (clue.floatable) return true;
  return !isSurfaceFlooded(notch, clue.surfaceY);
}

/** Why a card cannot be read, for the message line. */
export function floodedClueLine(clue, notch) {
  return `${clue.title} is under the tide at notch ${notch}. A floating bottle may carry it back.`;
}
