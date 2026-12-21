// The four screenshots are staged by playing the real game forward, never by drawing a special
// picture: each plan clicks the room, lifts tools and reads clues through applyAction, then the
// renderer draws whatever state those clicks reached.

import { createEscapeState, applyAction } from './roomSimulationStateMachine.js';
import { LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST } from './lockOrders12RotatingSequence.js';

export const SCREENSHOT_NAMES = ['cover', 'keypad', 'map', 'journal'];

function pressCipher(state, count) {
  const answer = state.locks[LOCK_KEYPAD].mechanism.answer;
  const actions = [];
  for (let index = 0; index < count; index += 1) actions.push({ kind: 'keypad-digit', digit: answer[index] });
  return actions;
}

function turnCombo(state, count) {
  const combo = state.locks[LOCK_DIAL].mechanism.answer;
  const actions = [];
  for (let index = 0; index < count; index += 1) actions.push({ kind: 'dial-turn', number: combo[index] });
  return actions;
}

function toolOfKind(state, kind) {
  return state.escape.tools.find((tool) => tool.kind === kind) ?? null;
}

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

export const SCREENSHOT_PLANS = {
  cover: { escapeNumber: 37, screen: 'room', secondsLeft: 686, clockSeconds: 12.4, hoveredId: 'sea-painting', stage: stageCover },
  keypad: { escapeNumber: 37, screen: 'closeup', secondsLeft: 612, clockSeconds: 8.2, hoveredId: 'closeup-key-OK', stage: stageKeypad },
  map: { escapeNumber: 1247, screen: 'map', secondsLeft: 498, clockSeconds: 6.1, hoveredId: null, stage: stageMap },
  journal: { escapeNumber: 37, screen: 'journal', secondsLeft: 566, clockSeconds: 9.7, hoveredId: null, stage: stageJournal },
};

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
