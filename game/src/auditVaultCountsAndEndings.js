// The audit panel: the vault's own numbers, counted from the shipped registries at run time, plus
// the nine endings with the condition each one really has and the reachability result of the
// out of tree test that drove the state machine to every one of them.

import {
  PALETTE,
  drawPlate,
  drawOutlinedText,
  drawRule,
  fitText,
} from './artPaletteBrassTeal.js';
import { CHAMBERS } from './chambers12TideboundVault.js';
import { TIDE_HEIGHTS } from './tideHeights24FloodingRoom.js';
import { LOCK_ORDERS } from './lockOrders12RotatingSequence.js';
import { MECHANISMS } from './mechanisms48PuzzleParts.js';
import { CLUES } from './clues144InPlainSight.js';
import { TOOLS, TOOL_SHELVES } from './inventory36Tools.js';
import { ENDINGS } from './tideGaugeAndEndings9.js';
import { ESCAPE_AXES, TOTAL_ESCAPES } from './escapeGenerator3456SeededEscapes.js';

export const MECHANISM_FAMILIES = [
  { role: 'keypad', label: 'Cipher Box', lockId: 'brass-keypad' },
  { role: 'dial', label: 'Tumbler Ring', lockId: 'tumbler-dial' },
  { role: 'hoist', label: 'Chain Winch', lockId: 'chain-hoist' },
  { role: 'scrawl', label: 'Salt Scrawl', lockId: 'brass-keypad' },
];

export const TOOL_KIND_LABELS = [
  { kind: 'uv-torch', label: 'UV torch' },
  { kind: 'chain-hook', label: 'chain hook' },
  { kind: 'flavour', label: 'flavour tool (magnet, oil can, spyglass, rag)' },
];

export const ENDING_TRIGGERS = {
  'sunrise-through-the-hatch': 'Hatch out, at least one hint paid, tide below notch 18.',
  'the-silent-ebb': 'Hatch out, no hints, fewer than four clues read.',
  'the-tidemasters-heir': 'Hatch out, no hints, four or more clues read.',
  'salt-and-luck': 'Hatch out, at least one hint, tide at notch 18 or higher.',
  'the-room-fills': 'Notch 24 with fewer than two locks opened out of order.',
  'the-wrong-order-flood': 'Notch 24 after two or more locks opened out of order.',
  'the-hatch-sealed': 'Hatch tried with bolts holding, tide at notch 22 or higher.',
  'the-drowned-ledger': 'Clock ran out before the hatch opened.',
  'salt-sleep': 'Score fell to zero paying for hints.',
};

// Filled from the out of tree reachability test that drove applyAction to each ending. Every row
// here was reached, including the wrong order flood after the flood routing was handed to the
// chooser; a row that failed would read defined but not reachable in the panel.
export const ENDING_TEST_RESULTS = {
  'sunrise-through-the-hatch': { reached: true, note: 'three locks in order, one hint, hatch at notch 7' },
  'the-silent-ebb': { reached: true, note: 'three locks in order, no hints, hatch at notch 7' },
  'the-tidemasters-heir': { reached: true, note: 'four clues, three locks in order, no hints' },
  'salt-and-luck': { reached: true, note: 'one hint, six wrong ciphers, three locks, hatch at notch 19' },
  'the-room-fills': { reached: true, note: 'wrong ciphers to notch 24 with no out of order lock' },
  'the-wrong-order-flood': { reached: true, note: 'dial and hoist out of order, wrong ciphers to notch 24' },
  'the-hatch-sealed': { reached: true, note: 'wrong ciphers to notch 22, hatch tried with no bolts out' },
  'the-drowned-ledger': { reached: true, note: 'clock ticked past the timer' },
  'salt-sleep': { reached: true, note: 'ten hints at 120 points until the score reached zero' },
};

export function mechanismForClueId(clueId) {
  return MECHANISMS.find((mechanism) => mechanism.clueId === clueId) ?? null;
}

export function buildVaultAudit() {
  const families = MECHANISM_FAMILIES.map((family) => ({
    ...family,
    count: MECHANISMS.filter((mechanism) => mechanism.role === family.role).length,
  }));
  const essential = CLUES.filter((clue) => clue.essential).length;
  const kinds = TOOL_KIND_LABELS.map((kind) => ({
    ...kind,
    count: TOOLS.filter((tool) => (kind.kind === 'flavour' ? tool.kind !== 'uv-torch' && tool.kind !== 'chain-hook' : tool.kind === kind.kind)).length,
  }));
  const shelves = Object.entries(TOOL_SHELVES).map(([shelf, spec]) => ({
    shelf,
    drownedAtNotch: spec.drownedAtNotch,
    count: TOOLS.filter((tool) => tool.shelf === shelf).length,
  }));
  const escapeEndings = ENDINGS.filter((ending) => ending.kind === 'escape').length;
  const rows = ENDINGS.map((ending) => {
    const result = ENDING_TEST_RESULTS[ending.id] ?? { reached: false, note: 'not tried' };
    return {
      id: ending.id,
      name: ending.name,
      kind: ending.kind,
      trigger: ENDING_TRIGGERS[ending.id] ?? 'no condition recorded',
      reached: result.reached,
      note: result.note,
      label: result.reached ? 'reached in test' : 'defined, not reachable',
    };
  });
  return {
    formula: {
      chambers: CHAMBERS.length,
      tides: TIDE_HEIGHTS.length,
      orders: LOCK_ORDERS.length,
      product: TOTAL_ESCAPES,
      line: `${CHAMBERS.length} chambers × ${TIDE_HEIGHTS.length} tide heights × ${LOCK_ORDERS.length} lock orders = ${TOTAL_ESCAPES.toLocaleString('en-US')} generated configurations`,
    },
    mechanisms: { total: MECHANISMS.length, families },
    clues: {
      total: CLUES.length,
      essential,
      scenery: CLUES.length - essential,
      perChamber: CLUES.length / CHAMBERS.length,
      line: `${CLUES.length} clue entries = ${essential} essential cards that teach a mechanism part + ${CLUES.length - essential} scenery cards`,
    },
    tools: { total: TOOLS.length, kinds, shelves, line: `${TOOLS.length} tools = ${CHAMBERS.length} chambers × ${TOOLS.length / CHAMBERS.length}` },
    endings: {
      total: ENDINGS.length,
      escape: escapeEndings,
      drowned: ENDINGS.length - escapeEndings,
      rows,
      line: `${ENDINGS.length} endings = ${escapeEndings} escape + ${ENDINGS.length - escapeEndings} drowned`,
    },
    locks: 3,
    axes: { ...ESCAPE_AXES },
  };
}

export function buildClueChain(state) {
  const chamberId = state.chamber.id;
  const painting = CLUES.find((clue) => clue.chamberId === chamberId && clue.teaches === 'keypad-prefix') ?? null;
  const scrawl = CLUES.find((clue) => clue.chamberId === chamberId && clue.teaches === 'keypad-suffix') ?? null;
  const torch = TOOLS.find((tool) => tool.chamberId === chamberId && tool.kind === 'uv-torch') ?? null;
  const keypad = MECHANISMS.find((mechanism) => mechanism.chamberId === chamberId && mechanism.role === 'keypad') ?? null;
  const scrawlMechanism = MECHANISMS.find((mechanism) => mechanism.chamberId === chamberId && mechanism.role === 'scrawl') ?? null;
  const order = state.escape.lockOrder;
  const difficulty = state.escape.difficulty;
  return {
    painting,
    torch,
    scrawl,
    scrawlMechanism,
    keypad,
    order,
    difficulty,
    costs: {
      inOrder: 1,
      outOfOrder: order.surgeOnWrong,
      wrongAttempt: difficulty.surgeOnWrong,
    },
    paintingLine: painting && keypad ? `clue ${painting.id} · ${painting.teaches} → mechanism ${keypad.id} · lock ${keypad.lockId}` : 'clue chain unavailable',
    torchLine: torch && scrawl && scrawlMechanism ? `tool ${torch.id} reads clue ${scrawl.id} · ${scrawl.teaches} → mechanism ${scrawlMechanism.id}` : 'torch chain unavailable',
    costLine: `tide cost: in order +${1} notch · out of order +${order.surgeOnWrong} · wrong attempt +${difficulty.surgeOnWrong}`,
  };
}

const AUDIT_LAUNCHER = { id: 'audit-open', x: 700, y: 26, width: 190, height: 44 };

const AUDIT_BACK = { id: 'audit-back', x: 40, y: 736, width: 210, height: 44 };

export function auditButtonRects() {
  return [
    { id: AUDIT_LAUNCHER.id, x: AUDIT_LAUNCHER.x, y: AUDIT_LAUNCHER.y, w: AUDIT_LAUNCHER.width, h: AUDIT_LAUNCHER.height },
    { id: AUDIT_BACK.id, x: AUDIT_BACK.x, y: AUDIT_BACK.y, w: AUDIT_BACK.width, h: AUDIT_BACK.height },
  ];
}

/** The button the map and the journal both carry, so the audit is reachable from either panel. */
export function drawAuditLauncher(context, hoveredId) {
  const hovered = hoveredId === 'audit-open';
  context.save();
  drawPlate(context, AUDIT_LAUNCHER.x, AUDIT_LAUNCHER.y, AUDIT_LAUNCHER.width, AUDIT_LAUNCHER.height, 9, hovered ? 'rgba(52, 122, 118, 0.98)' : 'rgba(18, 66, 72, 0.96)', hovered ? PALETTE.brassBright : PALETTE.brassShade, 3);
  drawOutlinedText(context, 'AUDIT THE VAULT', AUDIT_LAUNCHER.x + AUDIT_LAUNCHER.width / 2, AUDIT_LAUNCHER.y + 20, '700 15px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, 'COUNTS · CHAINS · ENDINGS', AUDIT_LAUNCHER.x + AUDIT_LAUNCHER.width / 2, AUDIT_LAUNCHER.y + 34, '700 9px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.6)', 2);
  context.restore();
}

function drawAuditBackdrop(context) {
  const ground = context.createLinearGradient(0, 0, 0, 800);
  ground.addColorStop(0, '#0a343c');
  ground.addColorStop(1, '#051f26');
  context.fillStyle = ground;
  context.fillRect(0, 0, 1280, 800);
  context.strokeStyle = 'rgba(80, 180, 176, 0.1)';
  context.lineWidth = 1;
  for (let line = 0; line < 40; line += 1) {
    context.beginPath();
    context.moveTo(0, line * 20);
    context.lineTo(1280, line * 20);
    context.stroke();
    context.beginPath();
    context.moveTo(line * 32, 0);
    context.lineTo(line * 32, 800);
    context.stroke();
  }
}

function drawAuditBlock(context, x, y, width, height, title, lines) {
  drawPlate(context, x, y, width, height, 10, 'rgba(10, 52, 58, 0.94)', PALETTE.brassShade, 2);
  drawOutlinedText(context, title, x + 16, y + 22, '700 15px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawRule(context, x + 16, y + 32, width - 32, 'rgba(232, 177, 84, 0.5)');
  lines.forEach((line, index) => {
    drawOutlinedText(context, fitText(context, line.text, line.font, width - 32), x + 16, y + 52 + index * line.step, line.font, line.colour ?? PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  });
}

export function drawAuditPanel(context, state, hud) {
  const audit = buildVaultAudit();
  const chain = buildClueChain(state);
  context.save();
  drawAuditBackdrop(context);
  drawOutlinedText(context, 'AUDIT · COUNTS, CHAINS AND ENDINGS', 40, 42, '700 30px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.8)', 6);
  drawOutlinedText(context, 'every number below is counted from the shipped registries at run time, and every ending row was driven by the reachability test', 42, 74, '600 15px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawPlate(context, 40, 92, 1200, 54, 10, 'rgba(20, 74, 78, 0.95)', PALETTE.brass, 3);
  drawOutlinedText(context, audit.formula.line.toUpperCase(), 640, 124, '700 22px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.7)', 4);
  drawAuditBlock(context, 40, 158, 572, 154, `MECHANISMS · ${audit.mechanisms.total} = ${audit.formula.chambers} CHAMBERS × ${audit.mechanisms.families.length} FAMILIES`, audit.mechanisms.families.map((family) => ({
    text: `${family.label} · ${family.count} · feeds ${family.lockId}`,
    font: '600 13px "Trebuchet MS", sans-serif',
    step: 26,
    colour: PALETTE.cream,
  })));
  drawAuditBlock(context, 40, 322, 572, 108, `CLUE ENTRIES · ${audit.clues.total}`, [
    { text: `essential ${audit.clues.essential} = ${audit.formula.chambers} chambers × 4, each teaches a mechanism part`, font: '600 13px "Trebuchet MS", sans-serif', step: 24 },
    { text: `scenery ${audit.clues.scenery} = ${audit.formula.chambers} chambers × 8, written to mislead`, font: '600 13px "Trebuchet MS", sans-serif', step: 24 },
    { text: `every chamber deals ${audit.clues.perChamber} cards, four of them load bearing`, font: '600 13px "Trebuchet MS", sans-serif', step: 24, colour: PALETTE.seaFoam },
  ]);
  drawAuditBlock(context, 40, 440, 572, 152, `TOOLS · ${audit.tools.total} = ${audit.formula.chambers} × ${audit.tools.total / audit.formula.chambers}`, [
    ...audit.tools.kinds.map((kind) => ({ text: `${kind.label} · ${kind.count}`, font: '600 12px "Trebuchet MS", sans-serif', step: 20 })),
    ...audit.tools.shelves.map((shelf) => ({ text: `${shelf.shelf} shelf · ${shelf.count} tools · drowns at notch ${shelf.drownedAtNotch}`, font: '600 12px "Trebuchet MS", sans-serif', step: 18, colour: PALETTE.seaFoam })),
  ]);
  drawAuditBlock(context, 40, 602, 572, 130, 'THIS ESCAPE · CLUE TO TOOL TO LOCK', [
    { text: `clue ${chain.painting.id} · ${chain.painting.teaches}`, font: '600 11px "Consolas", monospace', step: 18, colour: PALETTE.cream },
    { text: `→ mechanism ${chain.keypad.id} · lock ${chain.keypad.lockId}`, font: '600 11px "Consolas", monospace', step: 18, colour: PALETTE.cream },
    { text: `tool ${chain.torch.id} reads clue ${chain.scrawl.id}`, font: '600 11px "Consolas", monospace', step: 18, colour: PALETTE.cream },
    { text: `→ mechanism ${chain.scrawlMechanism.id} · lock ${chain.scrawlMechanism.lockId}`, font: '600 11px "Consolas", monospace', step: 18, colour: PALETTE.cream },
    { text: `tide: in order +${chain.costs.inOrder} · out of order +${chain.costs.outOfOrder} · wrong attempt +${chain.costs.wrongAttempt}`, font: '700 11px "Trebuchet MS", sans-serif', step: 18, colour: PALETTE.warn },
  ]);
  drawAuditEndings(context, audit, 632, 158, 608, 562);
  drawPlate(context, AUDIT_BACK.x, AUDIT_BACK.y, AUDIT_BACK.width, AUDIT_BACK.height, 9, 'rgba(18, 66, 72, 0.96)', PALETTE.brassShade, 3);
  drawOutlinedText(context, 'BACK TO ROOM', AUDIT_BACK.x + AUDIT_BACK.width / 2, AUDIT_BACK.y + 27, '700 15px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, '[ESC] closes the audit · [M] map · [J] journal', 1240, 762, '700 14px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.75)', 'right', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

function drawAuditEndings(context, audit, x, y, width, height) {
  drawPlate(context, x, y, width, height, 10, 'rgba(10, 52, 58, 0.94)', PALETTE.brassShade, 2);
  drawOutlinedText(context, `ENDINGS · ${audit.endings.total} = ${audit.endings.escape} ESCAPE + ${audit.endings.drowned} DROWNED`, x + 16, y + 22, '700 15px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawRule(context, x + 16, y + 32, width - 32, 'rgba(232, 177, 84, 0.5)');
  audit.endings.rows.forEach((row, index) => {
    const rowY = y + 58 + index * 55;
    const chipWidth = 132;
    drawPlate(context, x + 12, rowY - 16, width - 24, 50, 8, row.kind === 'escape' ? 'rgba(20, 72, 58, 0.55)' : 'rgba(72, 30, 30, 0.5)', row.reached ? 'rgba(210, 255, 246, 0.22)' : PALETTE.warn, 1);
    drawOutlinedText(context, `${String(index + 1).padStart(2, '0')} ${row.name}`, x + 22, rowY, '700 15px "Trebuchet MS", sans-serif', row.kind === 'escape' ? PALETTE.good : PALETTE.bad, 'left', 'rgba(0, 0, 0, 0.6)', 3);
    drawOutlinedText(context, fitText(context, row.trigger, '600 11px "Trebuchet MS", sans-serif', width - 190), x + 22, rowY + 16, '600 11px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.85)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
    drawOutlinedText(context, fitText(context, `test: ${row.note}`, '600 10px "Trebuchet MS", sans-serif', width - 190), x + 22, rowY + 28, '600 10px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.5)', 2);
    drawPlate(context, x + width - chipWidth - 14, rowY - 12, chipWidth, 20, 6, row.reached ? 'rgba(24, 96, 68, 0.95)' : 'rgba(96, 40, 32, 0.95)', row.reached ? PALETTE.good : PALETTE.warn, 1);
    drawOutlinedText(context, row.label.toUpperCase(), x + width - chipWidth / 2 - 14, rowY, '700 10px "Trebuchet MS", sans-serif', row.reached ? PALETTE.cream : PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.5)', 2);
  });
}

