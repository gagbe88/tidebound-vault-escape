// The escape itself, as a state machine with no browser in it. Every click the player makes and
// every action the screenshot director takes goes through applyAction, so the room drawn on screen,
// the HUD numbers and the ending are all readings of this one state.

import { generateEscape, nextEscapeNumber, TOTAL_ESCAPES } from './escapeGenerator3456SeededEscapes.js';
import {
  LOCK_KEYPAD,
  LOCK_DIAL,
  LOCK_HOIST,
  LOCK_NAMES,
  isNextLockInOrder,
  ordinalLockLabel,
} from './lockOrders12RotatingSequence.js';
import { mechanismForLock, scrawlForChamber } from './mechanisms48PuzzleParts.js';
import { isClueReachable, floodedClueLine } from './clues144InPlainSight.js';
import { isToolReachable, toolById } from './inventory36Tools.js';
import { waterlineForNotch, tideHeightAt, floatingBottleArrival, FULL_NOTCH } from './tideHeights24FloodingRoom.js';
import { chooseEnding, escapeScore, medalForScore, gaugeReadout } from './tideGaugeAndEndings9.js';
import {
  createKeypadEntry,
  pressKeypadDigit,
  backspaceKeypadEntry,
  clearKeypadEntry,
  evaluateKeypadCode,
  knownCipherParts,
  keypadDisplayCode,
  keypadLearningCaption,
} from './keypadCipherLearnCode.js';
import {
  createDialState,
  turnDialToNumber,
  resetDial,
  evaluateDialCombo,
  dialReadout,
  needleRadians,
} from './dialSafeRotateTumblers.js';
import { holdsUvTorch, readScrawlWithTorch, uvRevealCaption } from './uvTorchWallWriting.js';
import { pullHoistChain, hoistCaption, hoistProgress, holdsChainHook } from './chainHoistLiftGate.js';
import { grateState, magnetRecoverClue, holdsMagnet } from './floodedGrateDrain.js';
import { hatchBlockedReason, hatchReady, hatchObjectiveLine, HATCH_LOST_NOTCH } from './hatchEscapeFinalLock.js';
import { buildHint, applyHintCost, nextUnknownPart } from './hintSystemScoreCost.js';
import { startClock, advanceClock, formatClock, awardLockScore, penaltyForWrongAttempt } from './scoreTimerMedals.js';

/** The room hotspots a player can click, each with the clue placement it can show. */
export const ROOM_HOTSPOTS = [
  { id: 'sea-painting', placement: 'sea painting', label: 'the sea painting', x: 210, y: 200, w: 170, h: 150 },
  { id: 'salt-ledger', placement: 'salt ledger', label: 'the salt ledger', x: 900, y: 340, w: 200, h: 140 },
  { id: 'chain-plaque', placement: 'chain plaque', label: 'the chain plaque', x: 632, y: 500, w: 158, h: 92 },
  { id: 'wall-scrawl', placement: 'wall scrawl', label: 'the salt scrawl', x: 250, y: 400, w: 140, h: 120 },
  { id: 'crate-lid', placement: 'crate lid', label: 'the crate lid', x: 28, y: 636, w: 128, h: 62 },
  { id: 'bottle', placement: 'bottle', label: 'the floating bottle', x: 912, y: 600, w: 80, h: 90 },
  { id: 'tide-table', placement: 'tide table', label: 'the tide table', x: 60, y: 380, w: 130, h: 120 },
  { id: 'desk-blotter', placement: 'desk blotter', label: 'the desk blotter', x: 920, y: 520, w: 170, h: 90 },
  { id: 'pipe-run', placement: 'pipe etching', label: 'the steam pipe', x: 900, y: 240, w: 300, h: 80 },
  { id: 'anchor-plaque', placement: 'anchor plaque', label: 'the anchor plaque', x: 60, y: 540, w: 130, h: 100 },
  { id: 'lantern', placement: 'lantern shade', label: 'the lantern shade', x: 560, y: 66, w: 160, h: 62 },
  { id: 'porthole', placement: 'porthole rim', label: 'the porthole rim', x: 80, y: 110, w: 120, h: 120 },
];

/** The hotspot with a given id, or null. */
export function hotspotById(id) {
  return ROOM_HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

/** The mechanism that owns a lock in this escape. */
function mechanismOf(state, lockId) {
  return state.locks[lockId].mechanism;
}

/** Build the starting state of an escape from its number alone. */
export function createEscapeState(escapeNumber) {
  const escape = generateEscape(escapeNumber);
  const keypadMechanism = mechanismForLock(escape.chamber.id, LOCK_KEYPAD);
  const dialMechanism = mechanismForLock(escape.chamber.id, LOCK_DIAL);
  const hoistMechanism = mechanismForLock(escape.chamber.id, LOCK_HOIST);
  const clock = startClock(escape.difficulty);
  const startNotch = Math.max(escape.startNotch, escape.difficulty.startNotch);
  const state = {
    escape,
    chamber: escape.chamber,
    notch: startNotch,
    locks: {
      [LOCK_KEYPAD]: { open: false, mechanism: keypadMechanism, glow: 0 },
      [LOCK_DIAL]: { open: false, mechanism: dialMechanism, glow: 0 },
      [LOCK_HOIST]: { open: false, mechanism: hoistMechanism, glow: 0 },
    },
    locksOpen: 0,
    openedOrder: [],
    wrongOrderOpenings: 0,
    inventory: [],
    toolsTaken: [],
    cluesFound: [],
    knownParts: [],
    journal: [],
    keypadEntry: createKeypadEntry(),
    dialState: createDialState(),
    hoistPulls: 0,
    uvRevealed: false,
    tellKnown: false,
    easeSurgeArmed: false,
    score: escape.difficulty.scoreStart,
    hintsUsed: 0,
    secondsLeft: clock.secondsLeft,
    secondsUsed: clock.secondsUsed,
    wrongAttempts: 0,
    inspected: [],
    floatingClues: [],
    message: `The ${escape.chamber.name} stands at notch ${startNotch}. ${escape.lockOrder.tell}`,
    messageKind: 'info',
    log: [],
    endingId: null,
    finished: false,
    finalScore: 0,
    medal: null,
  };
  return state;
}

/** Push a line onto the room's message strip and its short log. */
function say(state, message, kind = 'info') {
  state.message = message;
  state.messageKind = kind;
  state.log.unshift({ message, kind, notch: state.notch });
  if (state.log.length > 40) state.log.pop();
}

/** Record the flood a tide rise caused, so the player sees what the water took. */
function noteFloodedCards(state, previousNotch) {
  const taken = state.escape.clues.filter(
    (clue) => !clue.floatable && clue.surfaceY > waterlineForNotch(previousNotch) && clue.surfaceY <= waterlineForNotch(state.notch),
  );
  for (const clue of taken) {
    if (state.cluesFound.includes(clue.id)) continue;
    state.log.unshift({ message: `The water takes ${clue.title}.`, kind: 'flood', notch: state.notch });
  }
  return taken;
}

/** Let a bottle clue drift into reach when this notch brings one. */
function noteFloatingBottle(state) {
  const arrival = floatingBottleArrival(state.notch);
  if (!arrival) return null;
  const bottleClue = state.escape.clues.find((clue) => clue.floatable && !state.cluesFound.includes(clue.id));
  if (!bottleClue || state.floatingClues.includes(bottleClue.id)) return null;
  state.floatingClues.push(bottleClue.id);
  state.log.unshift({ message: `A bottle drifts in at notch ${state.notch}: ${bottleClue.title}.`, kind: 'float', notch: state.notch });
  return bottleClue;
}

/** Raise the tide by whole notches and let the water do what water does. */
export function raiseTide(state, notches, reason) {
  const previous = state.notch;
  state.notch = Math.min(FULL_NOTCH, state.notch + Math.max(1, notches));
  noteFloodedCards(state, previous);
  noteFloatingBottle(state);
  if (state.notch >= FULL_NOTCH) {
    finishEscape(state, 'the-room-fills');
    say(state, `The tide reaches notch ${FULL_NOTCH} and the vault is full.`, 'flood');
  } else if (reason) {
    say(state, `${reason} The tide climbs to notch ${state.notch}.`, 'tide');
  }
  return state.notch;
}

/** Read a clue card into the journal, if the water has not taken it. */
function revealClue(state, clue, via = 'read') {
  if (!clue) return { ok: false, message: 'There is nothing to read there.' };
  if (state.cluesFound.includes(clue.id)) {
    return { ok: true, alreadyKnown: true, message: `${clue.title} is already in the journal.` };
  }
  const recovered = state.floatingClues.includes(clue.id);
  if (!isClueReachable(clue, state.notch) && !recovered) {
    return { ok: false, message: floodedClueLine(clue, state.notch) };
  }
  state.cluesFound.push(clue.id);
  if (clue.teaches !== 'nothing' && !state.knownParts.includes(clue.teaches)) state.knownParts.push(clue.teaches);
  state.score += 40;
  state.journal.unshift({ clueId: clue.id, title: clue.title, text: clue.text, placement: clue.placement, via, essential: clue.essential });
  return { ok: true, message: clue.text, clue };
}

/** The clue in this escape that sits on a given placement. */
function clueOnPlacement(state, placement) {
  return state.escape.clues.find((clue) => clue.placement === placement) ?? null;
}

/** Open a door lock, charging the tide one notch in order and more out of order. */
function openLock(state, lockId) {
  const lock = state.locks[lockId];
  if (lock.open) return { ok: false, message: `The ${LOCK_NAMES[lockId]} is already open.` };
  const inOrder = isNextLockInOrder(state.escape.lockOrder, lockId, state.openedOrder.length);
  lock.open = true;
  lock.glow = 1;
  state.openedOrder.push(lockId);
  state.locksOpen += 1;
  const points = awardLockScore(state, inOrder);
  if (!inOrder) state.wrongOrderOpenings += 1;
  const surge = inOrder ? 1 : state.escape.lockOrder.surgeOnWrong;
  const line = lock.mechanism ? lock.mechanism.solvedLine : `The ${LOCK_NAMES[lockId]} opens.`;
  say(state, `${line} ${points} points.`, 'lock');
  raiseTide(state, surge, inOrder ? 'One lock open, one notch up.' : 'Opened out of order, the tide surges.');
  return { ok: true, inOrder, points, message: state.message };
}

/** A wrong attempt costs score and pushes the water up by the difficulty's surge. */
function chargeWrongAttempt(state, message) {
  state.wrongAttempts += 1;
  penaltyForWrongAttempt(state);
  const armed = state.easeSurgeArmed;
  const surge = Math.max(1, state.escape.difficulty.surgeOnWrong - (armed ? 1 : 0));
  state.easeSurgeArmed = false;
  say(state, `${message}${armed ? ' The oil can spares one notch.' : ''}`, 'wrong');
  raiseTide(state, surge, '');
  return { ok: false, message: state.message };
}

/** Finish the escape with an ending and the score it earned. */
export function finishEscape(state, endingId) {
  if (state.finished) return state.ending;
  state.endingId = endingId;
  state.finished = true;
  const ending = chooseEnding(state);
  state.ending = ending;
  state.finalScore = ending.kind === 'escape' ? escapeScore(state) : Math.round(state.score / 2);
  state.medal = medalForScore(state.finalScore);
  state.log.unshift({ message: `${ending.name}: ${ending.line}`, kind: ending.kind, notch: state.notch });
  return ending;
}

/** Click something in the room. The wall scrawl uses the torch by itself when one is in hand. */
export function inspectTarget(state, targetId) {
  if (state.finished) return { ok: false, message: 'The room is over. Start another escape.' };
  const spot = hotspotById(targetId);
  if (!spot) return { ok: false, message: 'Nothing there answers a hand.' };
  if (!state.inspected.includes(targetId)) state.inspected.push(targetId);
  if (targetId === 'wall-scrawl') {
    if (!holdsUvTorch(state.inventory)) {
      say(state, 'The wall is only salt in this light. A UV torch would say more.', 'info');
      return { ok: false, message: state.message };
    }
    const scrawl = scrawlForChamber(state.chamber.id);
    state.uvRevealed = true;
    const reading = readScrawlWithTorch(state.inventory, scrawl.answer);
    const result = revealClue(state, clueOnPlacement(state, 'wall scrawl'), 'uv');
    say(state, `${reading.message} ${result.ok ? result.message : ''}`.trim(), 'clue');
    return { ok: result.ok, message: state.message };
  }
  const clue = clueOnPlacement(state, spot.placement);
  if (!clue) {
    say(state, `There is only ${spot.placement} there, and no card on it.`, 'info');
    return { ok: false, message: state.message };
  }
  const result = revealClue(state, clue);
  say(state, result.message, result.ok ? 'clue' : 'info');
  return result;
}

/** Lift a tool from its shelf, if the tide has not taken the shelf. */
export function takeTool(state, toolId) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  const tool = toolById(toolId);
  if (!tool || !state.escape.tools.some((owned) => owned.id === toolId)) {
    return { ok: false, message: 'That tool is not in this chamber.' };
  }
  if (state.toolsTaken.includes(toolId)) return { ok: false, message: `The ${tool.name} is already in the bar.` };
  if (!isToolReachable(tool, state.notch)) {
    say(state, `The ${tool.name} went under at notch ${tool.drownedAtNotch}.`, 'flood');
    return { ok: false, message: state.message };
  }
  state.toolsTaken.push(toolId);
  state.inventory.push(tool);
  say(state, `You lift the ${tool.name} from the ${tool.shelf} shelf.`, 'tool');
  return { ok: true, tool, message: state.message };
}

/** Use a tool on a part of the room. */
export function useToolOn(state, toolId, targetId) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  const tool = state.inventory.find((held) => held.id === toolId);
  if (!tool) return { ok: false, message: 'That tool is not in the bar yet.' };
  if (tool.use === 'read-scrawl') {
    if (targetId !== 'wall-scrawl') return { ok: false, message: 'The torch wants a wall, not that.' };
    state.uvRevealed = true;
    const scrawl = scrawlForChamber(state.chamber.id);
    const reading = readScrawlWithTorch(state.inventory, scrawl.answer);
    const result = revealClue(state, clueOnPlacement(state, 'wall scrawl'), 'uv');
    say(state, `${reading.message} ${result.ok ? result.message : ''}`.trim(), 'clue');
    return { ok: result.ok, message: state.message };
  }
  if (tool.use === 'recover-clue') {
    const drowned = state.escape.clues.find((clue) => !state.cluesFound.includes(clue.id) && !isClueReachable(clue, state.notch));
    const result = magnetRecoverClue(state.inventory, drowned);
    if (result.ok) {
      state.floatingClues.push(result.clue.id);
      const revealed = revealClue(state, result.clue, 'magnet');
      say(state, `${result.message} ${revealed.message}`, 'clue');
      return { ok: true, message: state.message };
    }
    say(state, result.message, 'info');
    return { ok: false, message: state.message };
  }
  if (tool.use === 'ease-surge') {
    state.easeSurgeArmed = true;
    say(state, 'You oil the door bolts. The next wrong attempt will cost one notch less.', 'tool');
    return { ok: true, message: state.message };
  }
  if (tool.use === 'read-tell') {
    state.tellKnown = true;
    say(state, `Through the spyglass the tell reads plain: ${state.escape.lockOrder.tell}`, 'clue');
    return { ok: true, message: state.message };
  }
  if (tool.use === 'clean-paint') {
    const decoy = state.escape.clues.find((clue) => !clue.essential && !state.cluesFound.includes(clue.id));
    const result = revealClue(state, decoy, 'rag');
    say(state, result.ok ? `The rag lifts the grime. ${result.message}` : 'The rag comes away clean.', result.ok ? 'clue' : 'info');
    return result;
  }
  return { ok: false, message: 'That tool does not answer here.' };
}

/** Punch a digit on the brass keypad. */
export function pressKey(state, digit) {
  if (state.locks[LOCK_KEYPAD].open) return { ok: false, message: 'The keypad is already open.' };
  pressKeypadDigit(state.keypadEntry, digit);
  return { ok: true, message: `Keypad reads ${keypadDisplayCode(state.keypadEntry)}.` };
}

/** Wipe the keypad. */
export function clearKeypad(state) {
  clearKeypadEntry(state.keypadEntry);
  return { ok: true, message: 'The keypad is wiped clean.' };
}

/** Backspace one keypad digit. */
export function backspaceKey(state) {
  backspaceKeypadEntry(state.keypadEntry);
  return { ok: true, message: `Keypad reads ${keypadDisplayCode(state.keypadEntry)}.` };
}

/** Submit the cipher. */
export function submitKeypad(state) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  if (state.locks[LOCK_KEYPAD].open) return { ok: false, message: 'The cipher box is already open.' };
  const mechanism = mechanismOf(state, LOCK_KEYPAD);
  const verdict = evaluateKeypadCode(state.keypadEntry, mechanism.answer);
  if (!verdict.complete) {
    say(state, 'The keypad wants four digits.', 'info');
    return { ok: false, message: state.message };
  }
  if (!verdict.ok) {
    clearKeypadEntry(state.keypadEntry);
    return chargeWrongAttempt(state, verdict.message);
  }
  clearKeypadEntry(state.keypadEntry);
  const opened = openLock(state, LOCK_KEYPAD);
  return { ok: true, message: state.message, opened };
}

/** Turn the dial to a number. */
export function turnDial(state, number) {
  if (state.locks[LOCK_DIAL].open) return { ok: false, message: 'The dial safe is already open.' };
  turnDialToNumber(state.dialState, number);
  return { ok: true, message: `The dial reads ${dialReadout(state.dialState)}.` };
}

/** Start the dial ring over. */
export function resetDialState(state) {
  resetDial(state.dialState);
  return { ok: true, message: 'The dial ring is back at zero.' };
}

/** Submit the dial combination. */
export function submitDial(state) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  if (state.locks[LOCK_DIAL].open) return { ok: false, message: 'The dial safe is already open.' };
  const mechanism = mechanismOf(state, LOCK_DIAL);
  const verdict = evaluateDialCombo(state.dialState, mechanism.answer);
  if (!verdict.complete) {
    say(state, 'The ring wants three numbers.', 'info');
    return { ok: false, message: state.message };
  }
  if (!verdict.ok) {
    resetDial(state.dialState);
    return chargeWrongAttempt(state, verdict.message);
  }
  resetDial(state.dialState);
  const opened = openLock(state, LOCK_DIAL);
  return { ok: true, message: state.message, opened };
}

/** Pull the chain hoist once. */
export function pullChain(state) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  if (state.locks[LOCK_HOIST].open) return { ok: false, message: 'The winch is already wound up.' };
  const mechanism = mechanismOf(state, LOCK_HOIST);
  const result = pullHoistChain(state, mechanism.answer);
  if (result.complete) {
    const opened = openLock(state, LOCK_HOIST);
    return { ok: true, message: state.message, opened };
  }
  say(state, result.message, result.ok ? 'tool' : 'info');
  return { ok: result.ok, message: state.message };
}

/** Turn the final hatch wheel. */
export function openHatch(state) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  const blocked = hatchBlockedReason(state);
  if (blocked) {
    if (state.notch >= HATCH_LOST_NOTCH) {
      finishEscape(state, 'the-hatch-sealed');
      return { ok: false, message: state.message };
    }
    say(state, blocked, 'info');
    return { ok: false, message: state.message };
  }
  const ending = finishEscape(state, null);
  say(state, `${ending.name}. ${ending.line}`, 'escape');
  return { ok: true, ending, message: state.message };
}

/** Buy a hint with score. */
export function askHint(state) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  const hint = buildHint(state);
  if (state.score < hint.cost) {
    say(state, `A hint costs ${hint.cost} points and the score is ${state.score}.`, 'info');
    return { ok: false, message: state.message };
  }
  applyHintCost(state, hint.cost);
  if (hint.part !== 'lock-order' && !state.knownParts.includes(hint.part)) state.knownParts.push(hint.part);
  state.journal.unshift({
    clueId: `hint-${hint.part}`,
    title: `Hint: ${hint.part.replace('-', ' ')}`,
    text: hint.text,
    placement: 'hint',
    via: 'hint',
    essential: false,
  });
  say(state, `Hint for ${hint.cost} points. ${hint.text}`, 'hint');
  if (state.score <= 0) finishEscape(state, 'salt-sleep');
  return { ok: true, hint, message: state.message };
}

/** Move the clock on by real seconds. */
export function tickClock(state, seconds) {
  if (state.finished) return { ok: false, message: 'The room is over.' };
  advanceClock(state, seconds);
  if (state.secondsLeft <= 0) {
    finishEscape(state, 'the-drowned-ledger');
    return { ok: false, message: state.message };
  }
  return { ok: true, message: formatClock(state.secondsLeft) };
}

/** The single door every action comes through. */
export function applyAction(state, action) {
  switch (action.kind) {
    case 'inspect':
      return inspectTarget(state, action.targetId);
    case 'take-tool':
      return takeTool(state, action.toolId);
    case 'use-tool':
      return useToolOn(state, action.toolId, action.targetId);
    case 'keypad-digit':
      return pressKey(state, action.digit);
    case 'keypad-clear':
      return clearKeypad(state);
    case 'keypad-back':
      return backspaceKey(state);
    case 'keypad-submit':
      return submitKeypad(state);
    case 'dial-turn':
      return turnDial(state, action.number);
    case 'dial-reset':
      return resetDialState(state);
    case 'dial-submit':
      return submitDial(state);
    case 'hoist-pull':
      return pullChain(state);
    case 'open-hatch':
      return openHatch(state);
    case 'hint':
      return askHint(state);
    case 'tick':
      return tickClock(state, action.seconds);
    default:
      return { ok: false, message: `Unknown action ${action.kind}.` };
  }
}

/** The objective line for the top of the screen. */
export function objectiveLine(state) {
  if (state.finished && state.ending) return `${state.ending.name}. ${state.ending.line}`;
  if (state.locksOpen < 3) {
    return ordinalLockLabel(state.escape.lockOrder, state.openedOrder.length);
  }
  return hatchObjectiveLine(state);
}

/** Everything the HUD needs, read off the state in one place. */
export function readHud(state) {
  return {
    escapePlate: state.escape.seedPlate,
    seedLabel: state.escape.seedLabel,
    formula: state.escape.formula,
    chamberLabel: state.chamber.name,
    chamberOrdinal: state.chamber.ordinal,
    chamberCount: 12,
    totalEscapes: TOTAL_ESCAPES,
    tideReadout: gaugeReadout(state.notch),
    tideCaption: tideHeightAt(state.notch).label,
    waterlineY: waterlineForNotch(state.notch),
    notch: state.notch,
    objective: objectiveLine(state),
    clock: formatClock(state.secondsLeft),
    score: state.score,
    hintsUsed: state.hintsUsed,
    locksOpen: state.locksOpen,
    clueCount: state.cluesFound.length,
    clueTotal: 144,
    toolCount: state.inventory.length,
    toolTotal: 36,
    keypadCode: knownCipherParts(state.knownParts, mechanismOf(state, LOCK_KEYPAD).answer),
    keypadTyped: keypadDisplayCode(state.keypadEntry),
    keypadCaption: keypadLearningCaption(state.knownParts),
    dialReadout: dialReadout(state.dialState),
    needleRadians: needleRadians(state.dialState),
    chainCaption: hoistCaption(state, mechanismOf(state, LOCK_HOIST).answer),
    chainProgress: hoistProgress(state, mechanismOf(state, LOCK_HOIST).answer),
    uvCaption: uvRevealCaption(state.uvRevealed),
    tellKnown: state.tellKnown,
    grate: grateState(state.notch),
    message: state.message,
    messageKind: state.messageKind,
    finished: state.finished,
    ending: state.ending ?? null,
    finalScore: state.finalScore,
    medal: state.medal,
    difficulty: state.escape.difficulty.name,
    nextPart: nextUnknownPart(state),
    hatchReady: hatchReady(state),
    hasTorch: holdsUvTorch(state.inventory),
    hasHook: holdsChainHook(state.inventory),
    hasMagnet: holdsMagnet(state.inventory),
  };
}

/** A fresh state on the next escape number, so a lost room always leads somewhere new. */
export function restartEscape(state) {
  return createEscapeState(nextEscapeNumber(state.escape.number));
}
