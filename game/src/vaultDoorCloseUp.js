// The close up of the vault door: the brass keypad at full size, the tumbler dial with its twenty
// numbers, and the UV wall panel where the salt scrawl shows the last two digits of the cipher.

import {
  PALETTE,
  drawPlate,
  drawBrassPlate,
  drawOutlinedText,
  drawRivetRow,
  roundedRectPath,
  fitText,
} from './artPaletteBrassTeal.js';
import { scrawlGlowStrength, scrawlGlowLines } from './uvTorchWallWriting.js';
import { mechanismForLock, scrawlForChamber } from './mechanisms48PuzzleParts.js';
import { LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST } from './lockOrders12RotatingSequence.js';
import { buildClueChain } from './auditVaultCountsAndEndings.js';

const KEY_GRID = { x: 74, y: 232, width: 100, height: 82, gapX: 10, gapY: 12, columns: 3 };

const DIAL = { x: 640, y: 400, radius: 150 };

const UV_PANEL = { x: 856, y: 130, width: 384, height: 520 };

const KEY_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'];

export function drawCloseUpPanel(context, state, hud, clockSeconds, hoveredId) {
  context.save();
  const ground = context.createLinearGradient(0, 0, 0, 800);
  ground.addColorStop(0, '#0d3f46');
  ground.addColorStop(1, '#051f26');
  context.fillStyle = ground;
  context.fillRect(0, 0, 1280, 800);
  drawOutlinedText(context, 'THE VAULT DOOR · CIPHER AND TUMBLERS', 40, 44, '700 32px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.8)', 6);
  drawOutlinedText(context, `${state.chamber.name.toUpperCase()} · ${hud.keypadCaption.toUpperCase()}`, 42, 78, '600 17px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, `${hud.chainCaption.toUpperCase()} · ${hud.uvCaption}`, 1240, 78, '600 14px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'right', 'rgba(0, 0, 0, 0.6)', 3);
  drawKeypadCloseUp(context, state, hud);
  drawDialCloseUp(context, state, hud, clockSeconds);
  drawUvCloseUp(context, state, hud, clockSeconds);
  drawCloseUpFooter(context, state, hud, hoveredId);
  context.restore();
}

function drawKeypadCloseUp(context, state, hud) {
  const open = state.locks[LOCK_KEYPAD].open;
  context.save();
  drawPlate(context, 40, 108, 384, 574, 14, 'rgba(24, 18, 8, 0.94)', open ? PALETTE.good : PALETTE.brassShade, 4);
  drawRivetRow(context, 56, 126, 9, 40, 4);
  drawOutlinedText(context, 'BRASS KEYPAD', 232, 152, '700 20px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.7)', 4);
  drawPlate(context, 64, 170, 336, 52, 8, '#0b241c', '#4f7a5a', 3);
  drawOutlinedText(context, open ? 'CIPHER ACCEPTED' : hud.keypadTyped, 232, 196, '700 34px "Consolas", monospace', open ? PALETTE.good : '#9ff0c8', 'center', 'rgba(0, 0, 0, 0.85)', 4);
  KEY_LABELS.forEach((label, index) => {
    const rect = keypadKeyRect(index);
    const isWord = label.length > 1;
    drawPlate(context, rect.x, rect.y, rect.width, rect.height, 8, isWord ? '#8a5220' : PALETTE.brass, PALETTE.brassShade, 3);
    context.strokeStyle = 'rgba(255, 240, 200, 0.45)';
    context.lineWidth = 1.5;
    roundedRectPath(context, rect.x + 4, rect.y + 4, rect.width - 8, rect.height - 8, 5);
    context.stroke();
    drawOutlinedText(context, label, rect.x + rect.width / 2, rect.y + rect.height / 2, isWord ? '700 26px "Trebuchet MS", sans-serif' : '700 34px "Trebuchet MS", sans-serif', isWord ? PALETTE.cream : '#2a1a06', 'center', 'rgba(255, 240, 200, 0.35)', 3);
  });
  drawOutlinedText(context, 'the painted wave gives the first two digits', 232, 622, '600 15px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, 'the salt scrawl gives the last two', 232, 646, '600 15px "Trebuchet MS", sans-serif', PALETTE.violet, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, hud.keypadCaption.toUpperCase(), 232, 670, '700 13px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

export function keypadKeyRect(index) {
  const column = index % KEY_GRID.columns;
  const row = Math.floor(index / KEY_GRID.columns);
  return {
    x: KEY_GRID.x + column * (KEY_GRID.width + KEY_GRID.gapX),
    y: KEY_GRID.y + row * (KEY_GRID.height + KEY_GRID.gapY),
    width: KEY_GRID.width,
    height: KEY_GRID.height,
    label: KEY_LABELS[index],
  };
}

function drawDialCloseUp(context, state, hud, clockSeconds) {
  const open = state.locks[LOCK_DIAL].open;
  context.save();
  drawPlate(context, 440, 108, 400, 574, 14, 'rgba(24, 18, 8, 0.94)', open ? PALETTE.good : PALETTE.brassShade, 4);
  drawRivetRow(context, 456, 126, 9, 42, 4);
  drawOutlinedText(context, 'TUMBLER DIAL', 640, 152, '700 20px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.7)', 4);
  const face = context.createRadialGradient(DIAL.x - 40, DIAL.y - 48, 20, DIAL.x, DIAL.y, DIAL.radius);
  face.addColorStop(0, '#ffe6ae');
  face.addColorStop(0.65, open ? '#8fe0b0' : '#d9a54d');
  face.addColorStop(1, open ? '#1f6b4c' : '#8a5c1f');
  context.fillStyle = face;
  context.beginPath();
  context.arc(DIAL.x, DIAL.y, DIAL.radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 7;
  context.stroke();
  context.fillStyle = '#3a2408';
  context.font = '700 20px "Trebuchet MS", sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (let number = 1; number <= 20; number += 1) {
    const angle = ((number - 1) / 20) * Math.PI * 2 - Math.PI / 2;
    context.fillText(String(number), DIAL.x + Math.cos(angle) * (DIAL.radius - 40), DIAL.y + Math.sin(angle) * (DIAL.radius - 40));
    context.strokeStyle = 'rgba(60, 38, 12, 0.7)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(DIAL.x + Math.cos(angle) * (DIAL.radius - 8), DIAL.y + Math.sin(angle) * (DIAL.radius - 8));
    context.lineTo(DIAL.x + Math.cos(angle) * (DIAL.radius - (number % 5 === 0 ? 26 : 20)), DIAL.y + Math.sin(angle) * (DIAL.radius - (number % 5 === 0 ? 26 : 20)));
    context.stroke();
  }
  const needle = hud.needleRadians - Math.PI / 2;
  context.strokeStyle = open ? '#0f4a33' : '#5a2f0c';
  context.lineWidth = 9;
  context.beginPath();
  context.moveTo(DIAL.x, DIAL.y);
  context.lineTo(DIAL.x + Math.cos(needle) * (DIAL.radius - 62), DIAL.y + Math.sin(needle) * (DIAL.radius - 62));
  context.stroke();
  drawPlate(context, DIAL.x - 26, DIAL.y - 26, 52, 52, 26, PALETTE.brassDark, PALETTE.brassShade, 4);
  drawOutlinedText(context, open ? 'OPEN' : hud.dialReadout, 640, 596, '700 26px "Consolas", monospace', open ? PALETTE.good : PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.7)', 4);
  drawOutlinedText(context, 'turn the ring to the numbers the salt ledger lists', 640, 628, '600 13px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

function drawUvCloseUp(context, state, hud, clockSeconds) {
  const scrawl = scrawlForChamber(state.chamber.id);
  const glow = scrawlGlowStrength(state.uvRevealed, clockSeconds);
  context.save();
  drawPlate(context, UV_PANEL.x, UV_PANEL.y, UV_PANEL.width, UV_PANEL.height, 14, '#120a24', PALETTE.brassShade, 4);
  if (state.uvRevealed) {
    const halo = context.createRadialGradient(UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 220, 20, UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 220, 260);
    halo.addColorStop(0, `rgba(170, 130, 255, ${0.75 * glow})`);
    halo.addColorStop(1, 'rgba(110, 70, 220, 0)');
    context.fillStyle = halo;
    context.fillRect(UV_PANEL.x, UV_PANEL.y, UV_PANEL.width, UV_PANEL.height);
  }
  context.save();
  context.strokeStyle = 'rgba(150, 120, 255, 0.12)';
  context.lineWidth = 2;
  for (let course = 0; course < 12; course += 1) {
    const courseY = UV_PANEL.y + 60 + course * 38;
    context.beginPath();
    context.moveTo(UV_PANEL.x + 8, courseY);
    context.lineTo(UV_PANEL.x + UV_PANEL.width - 8, courseY);
    context.stroke();
    for (let joint = 0; joint < 5; joint += 1) {
      const jointX = UV_PANEL.x + 20 + joint * 84 + (course % 2 === 0 ? 0 : 42);
      context.beginPath();
      context.moveTo(jointX, courseY);
      context.lineTo(jointX, courseY + 38);
      context.stroke();
    }
  }
  context.restore();
  drawOutlinedText(context, 'UV TORCH · WALL SCRAWL', UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 34, '700 18px "Trebuchet MS", sans-serif', PALETTE.violet, 'center', 'rgba(0, 0, 0, 0.7)', 3);
  if (state.uvRevealed) {
    const digits = scrawl.answer;
    drawOutlinedText(context, String(digits[0]), UV_PANEL.x + 120, UV_PANEL.y + 190, '700 150px "Trebuchet MS", sans-serif', '#efe2ff', 'center', `rgba(120, 80, 255, ${0.9 * glow})`, 10);
    drawOutlinedText(context, String(digits[1]), UV_PANEL.x + 264, UV_PANEL.y + 190, '700 150px "Trebuchet MS", sans-serif', '#efe2ff', 'center', `rgba(120, 80, 255, ${0.9 * glow})`, 10);
    scrawlGlowLines(digits).forEach((line, index) => {
      drawOutlinedText(context, line, UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 310 + index * 26, '700 18px "Trebuchet MS", sans-serif', PALETTE.violet, 'center', 'rgba(0, 0, 0, 0.7)', 3);
    });
    drawOutlinedText(context, 'LAST TWO DIGITS OF THE CIPHER', UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 392, '700 14px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.7)', 3);
    drawClueChainBlock(context, state);
  } else {
    for (let patch = 0; patch < 9; patch += 1) {
      context.fillStyle = 'rgba(200, 245, 235, 0.16)';
      context.beginPath();
      context.arc(UV_PANEL.x + 40 + ((patch * 71) % (UV_PANEL.width - 80)), UV_PANEL.y + 90 + ((patch * 53) % 320), 18 + (patch % 4) * 9, 0, Math.PI * 2);
      context.fill();
    }
    drawOutlinedText(context, 'nothing but salt', UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 220, '700 24px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.55)', 'center', 'rgba(0, 0, 0, 0.6)', 4);
    drawOutlinedText(context, 'lift the UV torch from the high shelf and use it here', UV_PANEL.x + UV_PANEL.width / 2, UV_PANEL.y + 270, '600 15px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.5)', 'center', 'rgba(0, 0, 0, 0.5)', 3);
  }
  context.restore();
}

function drawClueChainBlock(context, state) {
  const chain = buildClueChain(state);
  const left = UV_PANEL.x + 14;
  const centre = UV_PANEL.x + UV_PANEL.width / 2;
  const mono = '700 10px "Consolas", monospace';
  drawOutlinedText(context, 'CLUE TO TOOL TO LOCK · REAL IDS', centre, UV_PANEL.y + 410, '700 12px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.7)', 2);
  const lines = [
    chain.painting ? `clue ${chain.painting.id}` : 'clue unavailable',
    chain.keypad ? `teaches ${chain.painting ? chain.painting.teaches : 'nothing'} → ${chain.keypad.id}` : '',
    chain.torch && chain.scrawl ? `tool ${chain.torch.id} reads ${chain.scrawl.id}` : '',
    chain.scrawlMechanism ? `feeds ${chain.scrawlMechanism.id} → lock ${chain.keypad ? chain.keypad.lockId : 'brass-keypad'}` : '',
    `tide: in order +${chain.costs.inOrder} · out of order +${chain.costs.outOfOrder}`,
    `wrong cipher or dial +${chain.costs.wrongAttempt} (${chain.difficulty.name.toLowerCase()})`,
  ].filter(Boolean);
  lines.forEach((line, index) => {
    const warn = index >= lines.length - 2;
    drawOutlinedText(context, fitText(context, line, mono, UV_PANEL.width - 28), left, UV_PANEL.y + 430 + index * 15, mono, warn ? PALETTE.warn : PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.6)', 2);
  });
}

function drawCloseUpFooter(context, state, hud, hoveredId) {
  context.save();
  const buttons = [
    { id: 'back', label: 'BACK TO ROOM', x: 40, y: 706, width: 210, height: 62, key: 'ESC' },
    { id: 'submit-keypad', label: 'PUNCH CIPHER', x: 262, y: 706, width: 210, height: 62, key: 'ENTER' },
    { id: 'submit-dial', label: 'TURN DIAL', x: 484, y: 706, width: 210, height: 62, key: 'ENTER' },
    { id: 'hint', label: `HINT · ${state.escape.difficulty.hintCost} PTS`, x: 706, y: 706, width: 210, height: 62, key: 'H' },
  ];
  for (const button of buttons) {
    const hovered = hoveredId === `closeup-${button.id}`;
    drawPlate(context, button.x, button.y, button.width, button.height, 10, hovered ? 'rgba(52, 122, 118, 0.98)' : 'rgba(18, 66, 72, 0.96)', hovered ? PALETTE.brassBright : PALETTE.brassShade, 3);
    drawOutlinedText(context, button.label, button.x + button.width / 2, button.y + 24, '700 17px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.6)', 3);
    drawOutlinedText(context, `[${button.key}]`, button.x + button.width / 2, button.y + 46, '700 13px "Consolas", monospace', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.6)', 2);
  }
  drawOutlinedText(context, 'click a number on the ring to turn the dial', 936, 736, '600 14px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.65)', 'left', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

export function closeUpRects(state) {
  const rects = [];
  KEY_LABELS.forEach((label, index) => {
    const rect = keypadKeyRect(index);
    rects.push({ id: `key-${label}`, x: rect.x, y: rect.y, w: rect.width, h: rect.height, label });
  });
  rects.push({ id: 'closeup-back', x: 40, y: 706, w: 210, h: 62 });
  rects.push({ id: 'closeup-submit-keypad', x: 262, y: 706, w: 210, h: 62 });
  rects.push({ id: 'closeup-submit-dial', x: 484, y: 706, w: 210, h: 62 });
  rects.push({ id: 'closeup-hint', x: 706, y: 706, w: 210, h: 62 });
  return rects;
}

export function dialNumberAtPoint(state, px, py) {
  const dx = px - DIAL.x;
  const dy = py - DIAL.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 40 || distance > DIAL.radius + 10) return null;
  let angle = Math.atan2(dy, dx) + Math.PI / 2;
  if (angle < 0) angle += Math.PI * 2;
  return (Math.round((angle / (Math.PI * 2)) * 20) % 20) + 1;
}
