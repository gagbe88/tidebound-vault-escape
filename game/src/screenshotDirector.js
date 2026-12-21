// The four screenshots are staged by playing the real game forward, never by drawing a special
// picture: each plan clicks the room, lifts tools and reads clues through applyAction, then the
// renderer draws whatever state those clicks reached.

import { createEscapeState, applyAction } from './roomSimulationStateMachine.js';
import { LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST } from './lockOrders12RotatingSequence.js';

/** The names a screenshot can ask for, which are also the ?shot= values. */
export const SCREENSHOT_NAMES = ['cover', 'keypad', 'map', 'journal'];

/** Press a run of keypad digits from the mechanism's own answer. */
function pressCipher(state, count) {
  const answer = state.locks[LOCK_KEYPAD].mechanism.answer;
  const actions = [];
  for (let index = 0; index < count; index += 1) actions.push({ kind: 'keypad-digit', digit: answer[index] });
  return actions;
}

/** Turn a run of dial numbers from the mechanism's own combination. */
function turnCombo(state, count) {
  const combo = state.locks[LOCK_DIAL].mechanism.answer;
  const actions = [];
  for (let index = 0; index < count; index += 1) actions.push({ kind: 'dial-turn', number: combo[index] });
  return actions;
}

/** The tool of a kind in the current chamber, or null. */
function toolOfKind(state, kind) {
  return state.escape.tools.find((tool) => tool.kind === kind) ?? null;
}

/** Play the cover forward: three tools lifted, four cards read and the cipher box open. */
function stageCover(state) {
  const actions = [];
  const torch = toolOfKind(state, 'uv-torch');
  const hook = toolOfKind(state, 'chain-hook');
  const flavour = state.escape.tools.find((tool) => tool.kind !== 'uv-torch' && tool.kind !== 'chain-hook');
  actions.push({ kind: 'inspect', targetId: 'sea-painting' });
  if (torch) actions.push({ kind: 'take-tool', toolId: torch.id });
  if (torch) actions.push({ kind: 'use-tool', toolId: torch.id, targetId: 'wall-scrawl' });
  actions.push({ kind: 'inspect', targetId: 'salt-ledger' });
  if (hook) actions.push({ kind: 'take-tool', toolId: hook.id });
  if (flavour) actions.push({ kind: 'take-tool', toolId: flavour.id });
  actions.push({ kind: 'inspect', targetId: 'chain-plaque' });
  if (state.escape.lockOrder.order[0] === LOCK_KEYPAD) {
    actions.push(...pressCipher(state, 4));
    actions.push({ kind: 'keypad-submit' });
  }
  return actions;
}

/** Play the close up forward: the cipher half known, the ring part turned, the scrawl read. */
function stageKeypad(state) {
  const actions = [];
  const torch = toolOfKind(state, 'uv-torch');
  const hook = toolOfKind(state, 'chain-hook');
  actions.push({ kind: 'inspect', targetId: 'sea-painting' });
  if (torch) actions.push({ kind: 'take-tool', toolId: torch.id });
  if (torch) actions.push({ kind: 'use-tool', toolId: torch.id, targetId: 'wall-scrawl' });
  actions.push({ kind: 'inspect', targetId: 'salt-ledger' });
  if (hook) actions.push({ kind: 'take-tool', toolId: hook.id });
  actions.push({ kind: 'inspect', targetId: 'chain-plaque' });
  actions.push(...pressCipher(state, 2));
  actions.push(...turnCombo(state, 2));
  return actions;
}

/** Play the journal forward: every card of this chamber read and all three tools lifted. */
function stageJournal(state) {
  const actions = [];
  const torch = toolOfKind(state, 'uv-torch');
  const hook = toolOfKind(state, 'chain-hook');
  const flavour = state.escape.tools.find((tool) => tool.kind !== 'uv-torch' && tool.kind !== 'chain-hook');
  actions.push({ kind: 'inspect', targetId: 'sea-painting' });
  if (torch) actions.push({ kind: 'take-tool', toolId: torch.id });
  if (torch) actions.push({ kind: 'use-tool', toolId: torch.id, targetId: 'wall-scrawl' });
  actions.push({ kind: 'inspect', targetId: 'salt-ledger' });
  if (hook) actions.push({ kind: 'take-tool', toolId: hook.id });
  if (flavour) actions.push({ kind: 'take-tool', toolId: flavour.id });
  actions.push({ kind: 'inspect', targetId: 'chain-plaque' });
  return actions;
}

/** The map needs a room that has been walked a little, so the counter reads mid game. */
function stageMap(state) {
  const actions = [];
  const torch = toolOfKind(state, 'uv-torch');
  const hook = toolOfKind(state, 'chain-hook');
  actions.push({ kind: 'inspect', targetId: 'sea-painting' });
  if (torch) actions.push({ kind: 'take-tool', toolId: torch.id });
  if (hook) actions.push({ kind: 'take-tool', toolId: hook.id });
  actions.push({ kind: 'inspect', targetId: 'salt-ledger' });
  return actions;
}

/** The four plans: which escape, which screen, how much clock is left and where the pointer sits. */
export const SCREENSHOT_PLANS = {
  cover: { escapeNumber: 37, screen: 'room', secondsLeft: 686, clockSeconds: 12.4, hoveredId: 'sea-painting', stage: stageCover },
  keypad: { escapeNumber: 37, screen: 'closeup', secondsLeft: 612, clockSeconds: 8.2, hoveredId: 'closeup-key-OK', stage: stageKeypad },
  map: { escapeNumber: 1247, screen: 'map', secondsLeft: 498, clockSeconds: 6.1, hoveredId: null, stage: stageMap },
  journal: { escapeNumber: 37, screen: 'journal', secondsLeft: 566, clockSeconds: 9.7, hoveredId: null, stage: stageJournal },
};

/** Build the state a screenshot needs by playing the plan through the real state machine. */
export function buildScreenshotState(name) {
  const plan = SCREENSHOT_PLANS[name] ?? SCREENSHOT_PLANS.cover;
  const state = createEscapeState(plan.escapeNumber);
  const actions = plan.stage(state);
  for (const action of actions) applyAction(state, action);
  state.secondsLeft = plan.secondsLeft;
  state.secondsUsed = state.escape.difficulty.timerSeconds - plan.secondsLeft;
  return {
    state,
    screen: plan.screen,
    clockSeconds: plan.clockSeconds,
    hoveredId: plan.hoveredId,
    shotName: name,
  };
}
