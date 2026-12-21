// The hint system. A hint always names the next thing the room wants and costs score, never tide, so
// a stuck player can always buy their way forward and a proud one can keep the medal.

import { clueTeaching } from './clues144InPlainSight.js';
import { mechanismForLock, scrawlForChamber } from './mechanisms48PuzzleParts.js';
import { LOCK_NAMES } from './lockOrders12RotatingSequence.js';

export const HINT_PART_ORDER = ['keypad-prefix', 'keypad-suffix', 'dial-combo', 'hoist-pulls'];

export function nextUnknownPart(state) {
  return HINT_PART_ORDER.find((part) => !state.knownParts.includes(part)) ?? null;
}

export function buildHint(state) {
  const part = nextUnknownPart(state);
  const cost = state.escape.difficulty.hintCost;
  if (part === null) {
    const nextLock = state.escape.lockOrder.order[Math.min(state.openedOrder.length, 2)];
    return {
      part: 'lock-order',
      cost,
      text: `Everything is read. The door wants the ${LOCK_NAMES[nextLock]} next.`,
    };
  }
  const card = clueTeaching(state.escape.chamber.id, part);
  const mechanism = mechanismForLock(state.escape.chamber.id, state.escape.lockOrder.order[0]) ?? scrawlForChamber(state.escape.chamber.id);
  return {
    part,
    cost,
    text: card ? `${card.title}: ${card.text}` : `Look again at the ${mechanism ? mechanism.name : 'door'}.`,
  };
}

export function applyHintCost(state, cost) {
  state.score = Math.max(0, state.score - cost);
  state.hintsUsed += 1;
  return state.score;
}

export function hintsAffordable(state) {
  return Math.floor(state.score / state.escape.difficulty.hintCost);
}
