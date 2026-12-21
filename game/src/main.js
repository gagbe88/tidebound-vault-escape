// The boot and the loop. It owns the canvas, the screen the player is on, the one escape state and
// the pointer and keyboard that drive it. Every click becomes an action on the state machine, and
// every frame redraws the room or the panel that state is showing.

import { CHAMBER_COUNT } from './chambers12TideboundVault.js';
import { NOTCH_COUNT } from './tideHeights24FloodingRoom.js';
import { LOCK_ORDER_COUNT } from './lockOrders12RotatingSequence.js';
import { MECHANISM_COUNT } from './mechanisms48PuzzleParts.js';
import { CLUE_COUNT } from './clues144InPlainSight.js';
import { TOOL_COUNT } from './inventory36Tools.js';
import { ENDING_COUNT, DIFFICULTY_COUNT } from './tideGaugeAndEndings9.js';
import { TOTAL_ESCAPES } from './escapeGenerator3456SeededEscapes.js';
import { STAGE } from './artPaletteBrassTeal.js';
import { createEscapeState, applyAction, readHud, restartEscape } from './roomSimulationStateMachine.js';
import { drawChamberMapPanel, drawClueJournalPanel, drawEndingOverlay, endingButtonRects } from './panelsChamberMapAndJournal.js';
import { drawCloseUpPanel } from './vaultDoorCloseUp.js';
import { drawAuditPanel, auditButtonRects } from './auditVaultCountsAndEndings.js';
import { drawHud } from './interfaceHudOverlay.js';
import { createSoundEngine } from './soundWebAudioChimes.js';
import { buildScreenshotState } from './screenshotDirector.js';
import {
  actionForRoomPoint,
  actionForHudPoint,
  actionForCloseUpPoint,
  actionForKey,
  hoverIdForPoint,
  pointInRect,
} from './inputPointerAndKeyboard.js';
import { drawRoomScene } from './roomSceneRenderer.js';

const canvas = document.getElementById('vault');
const context = canvas.getContext('2d', { alpha: false });
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const stagedShot = shotName ? buildScreenshotState(shotName) : null;

let state = stagedShot ? stagedShot.state : createEscapeState(Number(params.get('escape') ?? '37'));
let screen = stagedShot ? stagedShot.screen : 'room';
let clockSeconds = stagedShot ? stagedShot.clockSeconds : 0;
let hoveredId = stagedShot ? stagedShot.hoveredId : null;
const frozen = Boolean(stagedShot);
const sound = createSoundEngine();
let lastFrame = 0;

function fitCanvas() {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
  canvas.width = Math.round(STAGE.width * ratio);
  canvas.height = Math.round(STAGE.height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.imageSmoothingEnabled = true;
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

function setScreen(next) {
  if (next === 'closeup' || next === 'room' || next === 'map' || next === 'journal' || next === 'audit') screen = next;
  announce();
}

function handleAction(action) {
  if (!action) return null;
  if (action.kind === 'ui') {
    setScreen(action.screen);
    return { ok: true };
  }
  if (action.kind === 'restart') {
    restart();
    return { ok: true };
  }
  const notchBefore = state.notch;
  const wasFinished = state.finished;
  const result = applyAction(state, action);
  if (state.notch > notchBefore) sound.tideSwell();
  if (result?.ok && action.kind === 'keypad-digit') sound.keypadClick();
  if (result?.ok && action.kind === 'dial-turn') sound.keypadClick();
  if (result?.ok && (action.kind === 'keypad-submit' || action.kind === 'dial-submit' || action.kind === 'hoist-pull')) sound.boltSlide();
  if (!result?.ok && (action.kind === 'keypad-submit' || action.kind === 'dial-submit')) sound.keypadRefuse();
  if (result?.ok && action.kind === 'take-tool') sound.toolLift();
  if (result?.ok && action.kind === 'inspect') sound.clueChime();
  if (result?.ok && action.kind === 'hint') sound.hint();
  if (!wasFinished && state.finished) {
    if (state.ending?.kind === 'escape') sound.hatchOpen();
    else sound.drown();
  }
  announce();
  return result;
}

function restart() {
  state = restartEscape(state);
  screen = 'room';
  clockSeconds = 0;
  hoveredId = null;
  announce();
}

function announce() {
  const hud = readHud(state);
  statusLine.textContent = `${hud.chamberLabel}. ${hud.objective} ${hud.message}`;
}

function onClick(event) {
  if (frozen) return;
  const point = stagePoint(event);
  if (state.finished && screen === 'room') {
    const button = endingButtonRects().find((rect) => pointInRect(rect, point.x, point.y));
    if (button && button.id === 'restart') restart();
    else if (button && button.id === 'map') setScreen('map');
    return;
  }
  let action = null;
  if (screen === 'room') {
    action = actionForHudPoint(state, point.x, point.y) ?? actionForRoomPoint(state, point.x, point.y);
  } else if (screen === 'closeup') {
    action = actionForCloseUpPoint(state, point.x, point.y);
  } else if (screen === 'map' || screen === 'journal') {
    const audit = auditButtonRects().find((rect) => rect.id === 'audit-open' && pointInRect(rect, point.x, point.y));
    action = audit ? { kind: 'ui', screen: 'audit' } : { kind: 'ui', screen: 'room' };
  } else if (screen === 'audit') {
    const back = auditButtonRects().find((rect) => rect.id === 'audit-back' && pointInRect(rect, point.x, point.y));
    action = { kind: 'ui', screen: back ? 'room' : 'audit' };
  }
  handleAction(action);
}

function onMove(event) {
  if (frozen) return;
  const point = stagePoint(event);
  hoveredId = hoverIdForPoint(state, screen, point.x, point.y);
  canvas.style.cursor = hoveredId ? 'pointer' : 'default';
}

function onKey(event) {
  if (frozen) return;
  const key = event.key;
  if (key === 'r' || key === 'R') {
    restart();
    return;
  }
  const action = actionForKey(state, screen, key);
  if (action) {
    event.preventDefault();
    handleAction(action);
  }
}

function draw() {
  const hud = readHud(state);
  if (screen === 'audit') drawAuditPanel(context, state, hud);
  else if (screen === 'map') drawChamberMapPanel(context, state, hud);
  else if (screen === 'journal') drawClueJournalPanel(context, state, hud);
  else if (screen === 'closeup') drawCloseUpPanel(context, state, hud, clockSeconds, hoveredId);
  else {
    drawRoomScene(context, state, hud, clockSeconds);
    drawHud(context, state, hud, clockSeconds, hoveredId);
    if (state.finished) drawEndingOverlay(context, state, hud);
  }
}

function frame(now) {
  const dt = lastFrame === 0 ? 0 : Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  clockSeconds += dt;
  if (!frozen && !state.finished && (screen === 'room' || screen === 'closeup')) {
    const result = applyAction(state, { kind: 'tick', seconds: dt });
    if (result.ok === false && state.finished) {
      if (state.ending?.kind === 'escape') sound.hatchOpen();
      else sound.drown();
      announce();
    }
  }
  draw();
  window.requestAnimationFrame(frame);
}

console.log(
  `The Tidebound Vault: ${CHAMBER_COUNT} chambers, ${NOTCH_COUNT} tide heights, ${LOCK_ORDER_COUNT} lock orders, ` +
    `${MECHANISM_COUNT} mechanisms, ${CLUE_COUNT} clue cards, ${TOOL_COUNT} tools, ${DIFFICULTY_COUNT} difficulty tides, ` +
    `${ENDING_COUNT} endings and ${TOTAL_ESCAPES} distinct escapes.`,
);

fitCanvas();
window.addEventListener('resize', fitCanvas);
canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);
announce();
draw();
window.requestAnimationFrame(frame);

// A small handle for the local tests: the real state, the real actions, the real screens.
window.tideboundGame = {
  get state() {
    return state;
  },
  get screen() {
    return screen;
  },
  get shot() {
    return shotName;
  },
  setScreen,
  handleAction,
  restart,
  readHud: () => readHud(state),
  hotspotAt: (x, y) => hoverIdForPoint(state, screen, x, y),
  stageShot: (name) => {
    const staged = buildScreenshotState(name);
    state = staged.state;
    screen = staged.screen;
    clockSeconds = staged.clockSeconds;
    hoveredId = staged.hoveredId;
    draw();
  },
  mute: () => sound.toggleMute(),
};
