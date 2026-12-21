// The HUD: the chamber plate and objective across the top, the tide gauge with its twenty four
// notches, the escape counter with its seed, and along the bottom the inventory bar with the tools
// found, the message strip and the buttons for the map, the journal and a hint.

import {
  PALETTE,
  TYPE,
  drawPlate,
  drawBrassPlate,
  drawOutlinedText,
  roundedRectPath,
  drawRivetRow,
  fitText,
} from './artPaletteBrassTeal.js';
import { NOTCH_COUNT, tideHeightAt, tideFillFraction } from './tideHeights24FloodingRoom.js';
import { TOTAL_ESCAPES, ESCAPE_AXES } from './escapeGenerator3456SeededEscapes.js';
import { toolBarLabel } from './inventory36Tools.js';

/** The top band the HUD lives in. */
export const HUD_BAND = { x: 0, y: 0, width: 1280, height: 92 };

/** The bottom bar with the inventory and the buttons. */
export const INVENTORY_BAND = { x: 0, y: 700, width: 1280, height: 100 };

/** How many tool slots the inventory bar shows. */
export const INVENTORY_SLOTS = 6;

/** The buttons along the bottom right, in drawing order. */
export const HUD_BUTTONS = [
  { id: 'map', label: 'MAP', key: 'M', x: 962, y: 736, width: 96, height: 56 },
  { id: 'journal', label: 'JOURNAL', key: 'J', x: 1066, y: 736, width: 96, height: 56 },
  { id: 'hint', label: 'HINT', key: 'H', x: 1170, y: 736, width: 96, height: 56 },
];

/** The button rectangles, for hit testing. */
export function hudButtonRects() {
  return HUD_BUTTONS.map((button) => ({ ...button }));
}

/** Draw the whole HUD for one state. */
export function drawHud(context, state, hud, clockSeconds, hoveredId) {
  drawTopBand(context);
  drawChamberPlate(context, 14, 8, 470, 76, state, hud);
  drawTideGaugeStrip(context, 494, 8, 356, 76, state, hud);
  drawEscapeCounterPlate(context, 860, 8, 406, 76, hud);
  drawInventoryBar(context, state, hud, hoveredId);
  drawStatChips(context, state, hud, clockSeconds);
}

/** The dark band the top plates sit on, with a brass lip under it. */
function drawTopBand(context) {
  const band = context.createLinearGradient(0, 0, 0, HUD_BAND.height);
  band.addColorStop(0, 'rgba(6, 32, 38, 0.97)');
  band.addColorStop(1, 'rgba(6, 32, 38, 0.86)');
  context.fillStyle = band;
  context.fillRect(0, 0, HUD_BAND.width, HUD_BAND.height);
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(0, HUD_BAND.height - 2);
  context.lineTo(HUD_BAND.width, HUD_BAND.height - 2);
  context.stroke();
  drawRivetRow(context, 24, HUD_BAND.height - 2, 34, 36, 3);
}

/** The chamber plate: which of the twelve rooms this is, and what the room wants next. */
function drawChamberPlate(context, x, y, width, height, state, hud) {
  context.save();
  drawPlate(context, x, y, width, height, 10, 'rgba(12, 54, 60, 0.92)', PALETTE.brassShade, 3);
  const chamberLine = `CHAMBER ${String(hud.chamberOrdinal).padStart(2, '0')} OF 12 · ${hud.chamberLabel.toUpperCase()}`;
  drawOutlinedText(context, fitText(context, chamberLine, '700 16px "Trebuchet MS", sans-serif', width - 32), x + 16, y + 20, '700 16px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, fitText(context, hud.objective, '700 19px "Trebuchet MS", sans-serif', width - 32), x + 16, y + 48, '700 19px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.7)', 4);
  const tellLine = `${hud.difficulty.toUpperCase()} TIDE · ${state.escape.lockOrder.name.toUpperCase()}`;
  drawOutlinedText(context, fitText(context, tellLine, '600 12px "Trebuchet MS", sans-serif', width - 32), x + 16, y + 68, '600 12px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.72)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
  context.restore();
}

/** The tide gauge: twenty four brass notches, the water inside them, and the notch count. */
function drawTideGaugeStrip(context, x, y, width, height, state, hud) {
  context.save();
  drawPlate(context, x, y, width, height, 10, 'rgba(10, 46, 52, 0.94)', PALETTE.brassShade, 3);
  drawOutlinedText(context, fitText(context, hud.tideReadout, '700 16px "Trebuchet MS", sans-serif', 196), x + 14, y + 20, '700 16px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  const tideWord = tideHeightAt(state.notch).label.split('· ')[1].toUpperCase();
  drawOutlinedText(context, fitText(context, tideWord, '700 13px "Trebuchet MS", sans-serif', width - 220), x + width - 14, y + 20, '700 13px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'right', 'rgba(0, 0, 0, 0.6)', 3);
  const trackX = x + 14;
  const trackY = y + 34;
  const trackWidth = width - 28;
  const trackHeight = 26;
  drawPlate(context, trackX, trackY, trackWidth, trackHeight, 6, 'rgba(4, 24, 28, 0.9)', 'rgba(210, 255, 246, 0.35)', 2);
  const fillWidth = trackWidth * tideFillFraction(state.notch);
  const water = context.createLinearGradient(trackX, trackY, trackX, trackY + trackHeight);
  water.addColorStop(0, 'rgba(140, 245, 226, 0.95)');
  water.addColorStop(1, 'rgba(26, 130, 140, 0.95)');
  context.fillStyle = water;
  context.fillRect(trackX + 2, trackY + 2, Math.max(2, fillWidth - 4), trackHeight - 4);
  context.strokeStyle = 'rgba(8, 40, 46, 0.7)';
  context.lineWidth = 2;
  for (let notch = 1; notch <= NOTCH_COUNT; notch += 1) {
    const tickX = trackX + (trackWidth * notch) / NOTCH_COUNT;
    context.beginPath();
    context.moveTo(tickX, trackY + 1);
    context.lineTo(tickX, trackY + trackHeight - 1);
    context.stroke();
  }
  context.fillStyle = PALETTE.brassBright;
  context.beginPath();
  context.arc(trackX + fillWidth, trackY + trackHeight / 2, 5, 0, Math.PI * 2);
  context.fill();
  drawOutlinedText(context, '1', trackX + 2, y + 70, '600 12px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.7)', 'left');
  drawOutlinedText(context, '24', trackX + trackWidth, y + 70, '600 12px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.7)', 'right');
  drawOutlinedText(context, 'EVERY LOCK RAISES THE TIDE ONE NOTCH', trackX + trackWidth / 2, y + 70, '600 12px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.7)', 'center');
  context.restore();
}

/** The escape counter: the number out of three thousand four hundred and fifty six, and its seed. */
function drawEscapeCounterPlate(context, x, y, width, height, hud) {
  context.save();
  drawPlate(context, x, y, width, height, 10, 'rgba(12, 54, 60, 0.94)', PALETTE.brassShade, 3);
  drawOutlinedText(context, hud.escapePlate, x + 14, y + 22, '700 22px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.7)', 4);
  drawOutlinedText(context, `${ESCAPE_AXES.chambers} CHAMBERS × ${ESCAPE_AXES.tides} TIDES × ${ESCAPE_AXES.orders} LOCK ORDERS`, x + 14, y + 46, '600 13px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.8)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
  drawOutlinedText(context, hud.seedLabel, x + 14, y + 66, '700 13px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  drawOutlinedText(context, `${hud.locksOpen} / 3 LOCKS`, x + width - 14, y + 66, '700 14px "Trebuchet MS", sans-serif', hud.locksOpen === 3 ? PALETTE.good : PALETTE.cream, 'right', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

/** The bottom bar: the message strip, the six tool slots and the three buttons. */
function drawInventoryBar(context, state, hud, hoveredId) {
  context.save();
  const band = context.createLinearGradient(0, INVENTORY_BAND.y, 0, INVENTORY_BAND.y + INVENTORY_BAND.height);
  band.addColorStop(0, 'rgba(8, 38, 44, 0.94)');
  band.addColorStop(1, 'rgba(5, 26, 32, 0.98)');
  context.fillStyle = band;
  context.fillRect(0, INVENTORY_BAND.y, INVENTORY_BAND.width, INVENTORY_BAND.height);
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(0, INVENTORY_BAND.y + 2);
  context.lineTo(INVENTORY_BAND.width, INVENTORY_BAND.y + 2);
  context.stroke();
  drawOutlinedText(context, 'INVENTORY', 16, INVENTORY_BAND.y + 16, '700 12px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 2);
  drawOutlinedText(context, `${hud.toolCount} of ${hud.toolTotal} tools · ${hud.clueCount} of ${hud.clueTotal} clues read`, 108, INVENTORY_BAND.y + 16, '600 12px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.75)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
  drawOutlinedText(context, fitText(context, hud.message, '600 15px "Trebuchet MS", sans-serif', 604), 16, INVENTORY_BAND.y + 38, '600 15px "Trebuchet MS", sans-serif', messageColour(hud.messageKind), 'left', 'rgba(0, 0, 0, 0.7)', 3);
  const slots = inventorySlotRects();
  for (let index = 0; index < INVENTORY_SLOTS; index += 1) {
    drawToolSlot(context, slots[index], state.inventory[index] ?? null, index);
  }
  for (const button of HUD_BUTTONS) drawButton(context, button, hoveredId === `button-${button.id}`, state, hud);
  context.restore();
}

/** The colour the message strip uses for each kind of line. */
function messageColour(kind) {
  if (kind === 'flood') return PALETTE.bad;
  if (kind === 'clue') return PALETTE.seaFoam;
  if (kind === 'lock' || kind === 'escape') return PALETTE.good;
  if (kind === 'wrong') return PALETTE.warn;
  if (kind === 'hint') return PALETTE.violet;
  return PALETTE.cream;
}

/** Where the six tool slots sit. */
export function inventorySlotRects() {
  const slots = [];
  const startX = 14;
  const gap = 6;
  const width = 148;
  for (let index = 0; index < INVENTORY_SLOTS; index += 1) {
    slots.push({ x: startX + index * (width + gap), y: 748, width, height: 44 });
  }
  return slots;
}

/** One tool slot: a glyph, a name and the use it has, or an empty socket. */
function drawToolSlot(context, slot, tool, index) {
  context.save();
  if (!tool) {
    drawPlate(context, slot.x, slot.y, slot.width, slot.height, 8, 'rgba(10, 44, 50, 0.7)', 'rgba(210, 255, 246, 0.22)', 2);
    drawOutlinedText(context, `${index + 1} · empty socket`, slot.x + 10, slot.y + 22, '600 13px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.4)', 'left');
    context.restore();
    return;
  }
  drawPlate(context, slot.x, slot.y, slot.width, slot.height, 8, 'rgba(24, 76, 74, 0.95)', PALETTE.brass, 2);
  drawPlate(context, slot.x + 6, slot.y + 7, 30, 30, 6, 'rgba(6, 30, 34, 0.9)', PALETTE.brassShade, 2);
  drawToolSlotGlyph(context, slot.x + 21, slot.y + 22, tool.kind);
  drawOutlinedText(context, fitText(context, tool.shortName ?? tool.name, '700 12px "Trebuchet MS", sans-serif', slot.width - 50), slot.x + 42, slot.y + 16, '700 12px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.6)', 2);
  drawOutlinedText(context, tool.use.replace('-', ' '), slot.x + 42, slot.y + 32, '600 11px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  context.restore();
}

/** The tiny glyph inside a tool slot. */
function drawToolSlotGlyph(context, x, y, kind) {
  context.save();
  context.strokeStyle = PALETTE.brassBright;
  context.fillStyle = PALETTE.brass;
  context.lineWidth = 3;
  if (kind === 'uv-torch') {
    context.fillRect(x - 5, y - 2, 10, 14);
    context.beginPath();
    context.arc(x, y - 6, 6, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.violet;
    context.beginPath();
    context.moveTo(x - 9, y - 12);
    context.lineTo(x + 9, y - 12);
    context.stroke();
  } else if (kind === 'chain-hook') {
    context.beginPath();
    context.arc(x, y + 4, 6, Math.PI * 0.2, Math.PI * 1.6);
    context.stroke();
    context.beginPath();
    context.moveTo(x, y - 2);
    context.lineTo(x, y - 12);
    context.stroke();
  } else {
    context.beginPath();
    context.arc(x, y, 7, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(x - 7, y);
    context.lineTo(x - 12, y + 8);
    context.moveTo(x + 7, y);
    context.lineTo(x + 12, y + 8);
    context.stroke();
  }
  context.restore();
}

/** The clock, the score and the hint count, in three small chips over the message strip. */
function drawStatChips(context, state, hud, clockSeconds) {
  const chips = [
    { label: 'CLOCK', value: hud.clock, colour: state.secondsLeft < 90 ? PALETTE.bad : PALETTE.cream },
    { label: 'SCORE', value: hud.score.toLocaleString('en-US'), colour: PALETTE.brassBright },
    { label: 'HINTS', value: `${hud.hintsUsed}`, colour: hud.hintsUsed === 0 ? PALETTE.good : PALETTE.violet },
  ];
  chips.forEach((chip, index) => {
    const x = 636 + index * 106;
    const y = 704;
    drawPlate(context, x, y, 100, 28, 6, 'rgba(10, 44, 50, 0.9)', 'rgba(210, 255, 246, 0.3)', 2);
    drawOutlinedText(context, chip.label, x + 6, y + 14, '700 10px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.6)', 'left');
    drawOutlinedText(context, chip.value, x + 95, y + 14, '700 13px "Consolas", monospace', chip.colour, 'right', 'rgba(0, 0, 0, 0.6)', 3);
  });
}

/** One bottom bar button, with its key letter and its state. */
function drawButton(context, button, hovered, state, hud) {
  context.save();
  const glow = hovered ? 0.9 : 0;
  drawPlate(context, button.x, button.y, button.width, button.height, 9, hovered ? 'rgba(52, 122, 118, 0.98)' : 'rgba(18, 66, 72, 0.96)', hovered ? PALETTE.brassBright : PALETTE.brassShade, 2, glow);
  drawOutlinedText(context, button.label, button.x + button.width / 2, button.y + 22, '700 15px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, `[${button.key}]`, button.x + button.width / 2, button.y + 42, '700 12px "Consolas", monospace', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.6)', 2);
  if (button.id === 'hint') {
    drawOutlinedText(context, `-${state.escape.difficulty.hintCost}`, button.x + button.width - 6, button.y + 12, '700 12px "Consolas", monospace', PALETTE.violet, 'right', 'rgba(0, 0, 0, 0.6)', 2);
  }
  context.restore();
}
