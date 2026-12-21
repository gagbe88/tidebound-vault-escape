// The four screenshots are staged by playing the real game forward, never by drawing a special
// picture: each plan clicks the room, lifts tools, reads clues and opens locks through applyAction,
// then the renderer draws whatever state those clicks reached.

import { createEscapeState, applyAction } from './roomSimulationStateMachine.js';
import { LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST } from './lockOrders12RotatingSequence.js';

export const SCREENSHOT_NAMES = ['cover', 'keypad', 'hoist', 'audit'];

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

function wrongDialAttempt(state) {
  const combo = state.locks[LOCK_DIAL].mechanism.answer;
  const actions = combo.map((number) => ({ kind: 'dial-turn', number: (number % 20) + 1 }));
  actions.push({ kind: 'dial-submit' });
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

function stageHoist(state) {
  const actions = [];
  const torch = toolOfKind(state, 'uv-torch');
  const hook = toolOfKind(state, 'chain-hook');
  const lowShelf = state.escape.tools.find((tool) => tool.shelf === 'low');
  actions.push({ kind: 'inspect', targetId: 'sea-painting' });
  if (torch) actions.push({ kind: 'take-tool', toolId: torch.id });
  if (hook) actions.push({ kind: 'take-tool', toolId: hook.id });
  for (let attempt = 0; attempt < 4; attempt += 1) actions.push(...wrongDialAttempt(state));
  const pulls = state.locks[LOCK_HOIST].mechanism.answer;
  for (let pull = 0; pull < pulls - 1; pull += 1) actions.push({ kind: 'hoist-pull' });
  if (lowShelf) actions.push({ kind: 'take-tool', toolId: lowShelf.id });
  return actions;
}

function stageAudit(state) {
  const actions = [];
  const torch = toolOfKind(state, 'uv-torch');
  actions.push({ kind: 'inspect', targetId: 'sea-painting' });
  if (torch) actions.push({ kind: 'take-tool', toolId: torch.id });
  if (torch) actions.push({ kind: 'use-tool', toolId: torch.id, targetId: 'wall-scrawl' });
  if (state.escape.lockOrder.order[0] === LOCK_KEYPAD) {
    actions.push(...pressCipher(state, 4));
    actions.push({ kind: 'keypad-submit' });
  }
  return actions;
}

export const SCREENSHOT_PLANS = {
  cover: { escapeNumber: 37, screen: 'room', secondsLeft: 686, clockSeconds: 12.4, hoveredId: 'sea-painting', stage: stageCover },
  keypad: { escapeNumber: 37, screen: 'closeup', secondsLeft: 612, clockSeconds: 8.2, hoveredId: 'closeup-key-OK', stage: stageKeypad },
  hoist: { escapeNumber: 37, screen: 'room', secondsLeft: 498, clockSeconds: 6.1, hoveredId: 'vault-winch', stage: stageHoist },
  audit: { escapeNumber: 37, screen: 'audit', secondsLeft: 566, clockSeconds: 9.7, hoveredId: null, stage: stageAudit },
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
