// The two full screen panels the player can open: the chamber map, which shows the twelve rooms and
// the three thousand four hundred and fifty six escapes they add up to, and the journal, which shows
// the thirty six tools and every clue card read so far.

import {
  PALETTE,
  drawPlate,
  drawBrassPlate,
  drawOutlinedText,
  drawRule,
  drawRivetRow,
  fitText,
} from './artPaletteBrassTeal.js';
import { CHAMBERS } from './chambers12TideboundVault.js';
import { TIDE_HEIGHTS } from './tideHeights24FloodingRoom.js';
import { LOCK_ORDERS } from './lockOrders12RotatingSequence.js';
import { MECHANISMS } from './mechanisms48PuzzleParts.js';
import { CLUES } from './clues144InPlainSight.js';
import { TOOLS } from './inventory36Tools.js';
import { ENDINGS, DIFFICULTY_TIDES, MEDALS } from './tideGaugeAndEndings9.js';
import { ESCAPE_AXES, TOTAL_ESCAPES, ESCAPES_PER_CHAMBER, escapeNumberFor, chamberRosterWithEscapeCounts } from './escapeGenerator3456SeededEscapes.js';

/** The map's card grid. */
const MAP_CARD = { width: 292, height: 150, gapX: 12, gapY: 14, startX: 38, startY: 152 };

/** The journal's tool grid. */
const TOOL_CELL = { width: 100, height: 84, gapX: 4, gapY: 4, startX: 40, startY: 122 };

/** Draw the chamber map: twelve rooms, their escapes, and the counter that holds them all. */
export function drawChamberMapPanel(context, state, hud) {
  context.save();
  drawPanelBackdrop(context);
  drawOutlinedText(context, 'THE TIDEBOUND VAULT · CHAMBER MAP', 40, 42, '700 34px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.8)', 6);
  drawOutlinedText(context, 'twelve named chambers, twenty four tide heights, twelve lock orders', 42, 74, '600 18px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawPlate(context, 900, 22, 342, 62, 10, 'rgba(12, 54, 60, 0.95)', PALETTE.brassShade, 3);
  drawOutlinedText(context, hud.escapePlate, 916, 44, '700 22px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.6)', 4);
  drawOutlinedText(context, hud.seedLabel, 916, 68, '700 14px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  drawPlate(context, 40, 96, 1202, 44, 10, 'rgba(20, 74, 78, 0.95)', PALETTE.brass, 3);
  drawOutlinedText(
    context,
    `${ESCAPE_AXES.chambers} CHAMBERS × ${ESCAPE_AXES.tides} TIDE HEIGHTS × ${ESCAPE_AXES.orders} LOCK ORDERS = ${TOTAL_ESCAPES.toLocaleString('en-US')} DISTINCT ESCAPES`,
    641,
    118,
    '700 24px "Trebuchet MS", sans-serif',
    PALETTE.brassBright,
    'center',
    'rgba(0, 0, 0, 0.7)',
    4,
  );
  const roster = chamberRosterWithEscapeCounts();
  roster.forEach((row, index) => {
    const column = index % 4;
    const rowIndex = Math.floor(index / 4);
    const x = MAP_CARD.startX + column * (MAP_CARD.width + MAP_CARD.gapX);
    const y = MAP_CARD.startY + rowIndex * (MAP_CARD.height + MAP_CARD.gapY);
    drawChamberCard(context, row, x, y, state);
  });
  drawMapFooter(context, state);
  drawOutlinedText(context, '[M] or [ESC] closes the map', 1236, 776, '700 15px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.75)', 'right', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

/** The dark teal ground both panels share. */
function drawPanelBackdrop(context) {
  const ground = context.createLinearGradient(0, 0, 0, 800);
  ground.addColorStop(0, '#0a343c');
  ground.addColorStop(1, '#051f26');
  context.fillStyle = ground;
  context.fillRect(0, 0, 1280, 800);
  context.strokeStyle = 'rgba(80, 180, 176, 0.12)';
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
  context.fillStyle = 'rgba(232, 177, 84, 0.06)';
  context.fillRect(0, 0, 1280, 8);
  context.fillRect(0, 792, 1280, 8);
}

/** One chamber card: its number, its name, its motif and the escapes it holds. */
function drawChamberCard(context, row, x, y, state) {
  const current = row.chamber.id === state.chamber.id;
  context.save();
  drawPlate(context, x, y, MAP_CARD.width, MAP_CARD.height, 10, current ? 'rgba(28, 96, 92, 0.98)' : 'rgba(10, 52, 58, 0.94)', current ? PALETTE.brassBright : PALETTE.brassShade, current ? 4 : 2);
  drawPlate(context, x + 10, y + 10, 46, 46, 8, PALETTE.brass, PALETTE.brassShade, 2);
  drawOutlinedText(context, String(row.chamber.ordinal).padStart(2, '0'), x + 33, y + 34, '700 24px "Trebuchet MS", sans-serif', '#2a1a06', 'center', 'rgba(255, 240, 200, 0.4)', 2);
  drawOutlinedText(context, fitText(context, row.chamber.name.toUpperCase(), '700 14px "Trebuchet MS", sans-serif', MAP_CARD.width - 80), x + 66, y + 26, '700 14px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, fitText(context, row.chamber.motif, '600 11px "Trebuchet MS", sans-serif', MAP_CARD.width - 80), x + 66, y + 46, '600 11px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.72)', 'left', 'rgba(0, 0, 0, 0.4)', 2);
  drawRule(context, x + 14, y + 70, MAP_CARD.width - 28, current ? PALETTE.brassBright : 'rgba(232, 177, 84, 0.55)');
  drawOutlinedText(context, `${ESCAPES_PER_CHAMBER} ESCAPES`, x + 14, y + 92, '700 18px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawOutlinedText(context, `${row.firstEscapeNumber.toLocaleString('en-US')} TO ${row.lastEscapeNumber.toLocaleString('en-US')}`, x + 14, y + 114, '600 12px "Consolas", monospace', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  drawOutlinedText(context, current ? 'YOU ARE HERE' : 'SEALED', x + MAP_CARD.width - 14, y + 92, '700 13px "Trebuchet MS", sans-serif', current ? PALETTE.good : 'rgba(226, 250, 240, 0.4)', 'right', 'rgba(0, 0, 0, 0.5)', 2);
  drawOutlinedText(context, `TIDE ${row.chamber.ordinal + 2} · ORDER ${((row.chamber.ordinal * 3) % 12) + 1}`, x + MAP_CARD.width - 14, y + 114, '600 12px "Consolas", monospace', 'rgba(226, 250, 240, 0.55)', 'right', 'rgba(0, 0, 0, 0.5)', 2);
  context.restore();
}

/** The map footer: the three difficulty tides and the counts behind the contest. */
function drawMapFooter(context, state) {
  context.save();
  const y = 646;
  drawPlate(context, 40, y, 596, 118, 10, 'rgba(10, 52, 58, 0.94)', PALETTE.brassShade, 2);
  drawOutlinedText(context, 'THREE DIFFICULTY TIDES', 58, y + 20, '700 15px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  DIFFICULTY_TIDES.forEach((tide, index) => {
    const ty = y + 40 + index * 24;
    const active = tide.id === state.escape.difficulty.id;
    drawOutlinedText(context, `${tide.name.toUpperCase()} · start notch ${tide.startNotch} · clock ${Math.round(tide.timerSeconds / 60)} min`, 58, ty, '600 13px "Trebuchet MS", sans-serif', active ? PALETTE.good : 'rgba(226, 250, 240, 0.75)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
  });
  drawPlate(context, 650, y, 592, 118, 10, 'rgba(10, 52, 58, 0.94)', PALETTE.brassShade, 2);
  drawOutlinedText(context, 'THE VAULT IN NUMBERS', 668, y + 20, '700 15px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  const stats = [
    `${TIDE_HEIGHTS.length} tide heights`,
    `${LOCK_ORDERS.length} lock orders`,
    `${MECHANISMS.length} mechanisms`,
    `${CLUES.length} clue cards`,
    `${TOOLS.length} tools`,
    `${ENDINGS.length} endings`,
  ];
  stats.forEach((stat, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    drawOutlinedText(context, `· ${stat}`, 668 + column * 190, y + 44 + row * 24, '600 14px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  });
  drawOutlinedText(context, `${MEDALS.length} medals · 3 locks · 1 hatch`, 668, y + 96, '600 13px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.5)', 2);
  context.restore();
}

/** Break a line into as many lines as it needs at a pixel width. */
function wrapText(context, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line === '' ? word : `${line} ${word}`;
    if (context.measureText(candidate).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** Draw the clue journal: the thirty six tools on the left, the clues read on the right. */
export function drawClueJournalPanel(context, state, hud) {
  context.save();
  drawPanelBackdrop(context);
  drawOutlinedText(context, 'CLUE JOURNAL · 144 CLUES IN PLAIN SIGHT', 40, 42, '700 30px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.8)', 6);
  drawOutlinedText(context, 'every card read, every tool found, and the four mechanisms of this chamber', 42, 74, '600 17px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  drawPlate(context, 940, 22, 302, 62, 10, 'rgba(12, 54, 60, 0.95)', PALETTE.brassShade, 3);
  drawOutlinedText(context, `${hud.clueCount} OF ${hud.clueTotal} CLUES READ`, 956, 44, '700 20px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.6)', 4);
  drawOutlinedText(context, `${hud.toolCount} OF ${hud.toolTotal} TOOLS FOUND`, 956, 68, '700 16px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.5)', 3);
  drawToolGridPanel(context, state);
  drawClueJournalColumn(context, state);
  drawMechanismStrip(context, state);
  drawOutlinedText(context, '[J] or [ESC] closes the journal', 1236, 776, '700 15px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.75)', 'right', 'rgba(0, 0, 0, 0.6)', 3);
  context.restore();
}

/** The tool grid: every one of the thirty six tools, the ones found lit up. */
function drawToolGridPanel(context, state) {
  context.save();
  drawPlate(context, 24, 96, 668, 560, 12, 'rgba(10, 52, 58, 0.95)', PALETTE.brassShade, 3);
  drawOutlinedText(context, '36 TOOLS · 3 FOR EACH OF 12 CHAMBERS', 42, 118, '700 16px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  TOOLS.forEach((tool, index) => {
    const column = index % 6;
    const row = Math.floor(index / 6);
    const x = TOOL_CELL.startX + column * (TOOL_CELL.width + TOOL_CELL.gapX);
    const y = TOOL_CELL.startY + row * (TOOL_CELL.height + TOOL_CELL.gapY);
    const owned = state.inventory.some((held) => held.id === tool.id);
    const inChamber = tool.chamberId === state.chamber.id;
    drawPlate(context, x, y, TOOL_CELL.width, TOOL_CELL.height, 6, owned ? 'rgba(36, 110, 96, 0.98)' : 'rgba(8, 40, 46, 0.92)', owned ? PALETTE.good : inChamber ? PALETTE.brass : 'rgba(210, 255, 246, 0.18)', owned || inChamber ? 2 : 1);
    drawOutlinedText(context, String(tool.index + 1).padStart(2, '0'), x + 6, y + 12, '700 12px "Consolas", monospace', owned ? PALETTE.good : 'rgba(226, 250, 240, 0.5)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
    const name = tool.name.replace(/^(.*) (UV Torch|Chain Hook|Brass Magnet|Oil Can|Spyglass|Rag)$/, '$2');
    drawOutlinedText(context, fitText(context, name, '700 11px "Trebuchet MS", sans-serif', TOOL_CELL.width - 12), x + 6, y + 32, '700 11px "Trebuchet MS", sans-serif', owned ? PALETTE.cream : 'rgba(226, 250, 240, 0.72)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
    drawOutlinedText(context, tool.use.replace('-', ' '), x + 6, y + 50, '600 11px "Trebuchet MS", sans-serif', owned ? PALETTE.seaFoam : 'rgba(226, 250, 240, 0.45)', 'left', 'rgba(0, 0, 0, 0.4)', 2);
    drawOutlinedText(context, `ch ${String(tool.chamberOrdinal).padStart(2, '0')} · ${tool.shelf}`, x + 6, y + 68, '600 10px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.4)', 'left', 'rgba(0, 0, 0, 0.4)', 2);
    if (owned) {
      drawPlate(context, x + TOOL_CELL.width - 20, y + 4, 16, 16, 8, PALETTE.good, '#0d3a1f', 2);
      drawOutlinedText(context, '✓', x + TOOL_CELL.width - 12, y + 12, '700 11px "Trebuchet MS", sans-serif', '#0d3a1f', 'center', 'rgba(255, 255, 255, 0.2)', 1);
    }
  });
  context.restore();
}

/** The clue column: each card read, with its placement and what it taught. */
function drawClueJournalColumn(context, state) {
  context.save();
  drawPlate(context, 708, 96, 548, 560, 12, 'rgba(10, 52, 58, 0.95)', PALETTE.brassShade, 3);
  drawOutlinedText(context, 'CARDS READ IN THIS ROOM', 726, 118, '700 16px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  const entries = state.journal.slice(0, 6);
  if (entries.length === 0) {
    drawOutlinedText(context, 'No cards read yet. Click the things on the wall that carry writing.', 726, 160, '600 15px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.65)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
  }
  entries.forEach((entry, index) => {
    const y = 136 + index * 84;
    drawPlate(context, 724, y, 516, 78, 8, 'rgba(238, 226, 196, 0.95)', '#b59a6a', 2);
    drawOutlinedText(context, entry.title, 738, y + 16, '700 15px "Trebuchet MS", sans-serif', '#3a2408', 'left', 'rgba(255, 255, 255, 0.35)', 2);
    drawOutlinedText(context, entry.placement.toUpperCase(), 1228, y + 16, '700 11px "Trebuchet MS", sans-serif', '#7a5a2a', 'right', 'rgba(255, 255, 255, 0.3)', 2);
    context.font = '600 13px "Trebuchet MS", sans-serif';
    const lines = wrapText(context, entry.text, 496).slice(0, 3);
    lines.forEach((line, lineIndex) => {
      drawOutlinedText(context, line, 738, y + 38 + lineIndex * 17, '600 13px "Trebuchet MS", sans-serif', '#3f2c10', 'left', 'rgba(255, 255, 255, 0.25)', 2);
    });
  });
  drawHiddenCardRow(context, state, entries.length);
  context.restore();
}

/** The eight cards of this chamber that are still face down, so the journal shows the whole deck. */
function drawHiddenCardRow(context, state, shown) {
  const hidden = state.escape.clues.filter((clue) => !state.cluesFound.includes(clue.id));
  const baseY = 520;
  drawOutlinedText(context, `STILL HIDDEN IN THIS CHAMBER · ${hidden.length} CARDS`, 726, baseY - 16, '700 14px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.7)', 'left', 'rgba(0, 0, 0, 0.5)', 2);
  hidden.slice(0, 8).forEach((clue, index) => {
    const column = index % 4;
    const row = Math.floor(index / 4);
    const x = 726 + column * 128;
    const y = baseY + row * 74;
    drawPlate(context, x, y, 120, 66, 6, 'rgba(28, 70, 74, 0.95)', 'rgba(210, 255, 246, 0.25)', 2);
    context.save();
    context.strokeStyle = 'rgba(226, 250, 240, 0.18)';
    context.lineWidth = 2;
    for (let line = 0; line < 5; line += 1) {
      context.beginPath();
      context.moveTo(x + 10, y + 12 + line * 11);
      context.lineTo(x + 110, y + 12 + line * 11);
      context.stroke();
    }
    context.restore();
    drawOutlinedText(context, '?', x + 60, y + 34, '700 26px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.35)', 'center', 'rgba(0, 0, 0, 0.5)', 3);
    drawOutlinedText(context, clue.placement.toUpperCase(), x + 60, y + 56, '700 10px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.4)', 'center', 'rgba(0, 0, 0, 0.4)', 2);
  });
}

/** The strip under the panels: the four mechanisms of this chamber and their answers. */
function drawMechanismStrip(context, state) {
  context.save();
  const y = 664;
  drawPlate(context, 24, y, 1232, 100, 12, 'rgba(14, 62, 66, 0.96)', PALETTE.brassShade, 3);
  drawOutlinedText(context, '48 MECHANISMS · THIS CHAMBER CARRIES FOUR', 42, y + 20, '700 15px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 3);
  const mechanisms = MECHANISMS.filter((mechanism) => mechanism.chamberId === state.chamber.id);
  mechanisms.forEach((mechanism, index) => {
    const x = 42 + index * 300;
    const solved = state.locks[mechanism.lockId]?.open === true && mechanism.role !== 'scrawl';
    drawPlate(context, x, y + 34, 288, 54, 8, solved ? 'rgba(30, 96, 76, 0.95)' : 'rgba(8, 40, 46, 0.92)', solved ? PALETTE.good : PALETTE.brass, 2);
    drawOutlinedText(context, mechanism.name.replace(state.chamber.name.replace(/^The /, ''), '').trim() || mechanism.role, x + 12, y + 50, '700 14px "Trebuchet MS", sans-serif', PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.6)', 2);
    drawOutlinedText(context, `${mechanism.role.toUpperCase()} · ${mechanism.answerText}`, x + 12, y + 72, '700 14px "Consolas", monospace', solved ? PALETTE.good : PALETTE.brassBright, 'left', 'rgba(0, 0, 0, 0.6)', 2);
    drawOutlinedText(context, solved ? 'OPEN' : 'SHUT', x + 276, y + 50, '700 12px "Trebuchet MS", sans-serif', solved ? PALETTE.good : 'rgba(226, 250, 240, 0.5)', 'right', 'rgba(0, 0, 0, 0.5)', 2);
  });
  context.restore();
}

/** The ending panel: how the escape ended, what it scored and the medal it earned. */
export function drawEndingOverlay(context, state, hud) {
  const ending = state.ending;
  if (!ending) return;
  const escape = ending.kind === 'escape';
  context.save();
  context.fillStyle = 'rgba(3, 18, 22, 0.72)';
  context.fillRect(0, 0, 1280, 800);
  drawPlate(context, 250, 150, 780, 470, 18, 'rgba(10, 46, 52, 0.98)', escape ? PALETTE.good : PALETTE.bad, 6);
  drawPlate(context, 250, 150, 780, 62, 18, escape ? 'rgba(26, 96, 70, 0.98)' : 'rgba(96, 36, 30, 0.98)', PALETTE.brassShade, 3);
  drawOutlinedText(context, escape ? 'YOU GOT OUT' : 'THE ROOM KEPT YOU', 640, 181, '700 26px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.8)', 5);
  drawOutlinedText(context, ending.name, 640, 258, '700 40px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.8)', 6);
  context.font = '600 19px "Trebuchet MS", sans-serif';
  const lineWidth = 700;
  const words = ending.line.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line === '' ? word : `${line} ${word}`;
    if (context.measureText(candidate).width > lineWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line !== '') lines.push(line);
  lines.forEach((text, index) => {
    drawOutlinedText(context, text, 640, 306 + index * 28, '600 19px "Trebuchet MS", sans-serif', PALETTE.seaFoam, 'center', 'rgba(0, 0, 0, 0.7)', 4);
  });
  context.font = '600 16px "Trebuchet MS", sans-serif';
  const epilogueWords = ending.epilogue.split(' ');
  const epilogueLines = [];
  let epilogueLine = '';
  for (const word of epilogueWords) {
    const candidate = epilogueLine === '' ? word : `${epilogueLine} ${word}`;
    if (context.measureText(candidate).width > lineWidth && epilogueLine !== '') {
      epilogueLines.push(epilogueLine);
      epilogueLine = word;
    } else {
      epilogueLine = candidate;
    }
  }
  if (epilogueLine !== '') epilogueLines.push(epilogueLine);
  epilogueLines.forEach((text, index) => {
    drawOutlinedText(context, text, 640, 392 + index * 24, '600 16px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.82)', 'center', 'rgba(0, 0, 0, 0.6)', 3);
  });
  drawPlate(context, 330, 448, 620, 66, 10, 'rgba(6, 32, 38, 0.96)', PALETTE.brassShade, 3);
  drawOutlinedText(context, `${state.finalScore.toLocaleString('en-US')} POINTS`, 640, 470, '700 30px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.7)', 4);
  drawOutlinedText(context, `${state.medal ? state.medal.name.toUpperCase() : 'NO MEDAL'} · ${state.cluesFound.length} CLUES · ${state.hintsUsed} HINTS · TIDE ${state.notch} OF 24`, 640, 500, '700 15px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawPlate(context, 380, 540, 240, 56, 10, 'rgba(26, 96, 76, 0.98)', PALETTE.brass, 3);
  drawOutlinedText(context, 'R · ANOTHER ESCAPE', 500, 568, '700 17px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.7)', 3);
  drawPlate(context, 660, 540, 240, 56, 10, 'rgba(18, 66, 72, 0.98)', PALETTE.brassShade, 3);
  drawOutlinedText(context, 'M · THE CHAMBER MAP', 780, 568, '700 17px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.7)', 3);
  context.restore();
}

/** The two ending panel buttons, for hit testing. */
export function endingButtonRects() {
  return [
    { id: 'restart', x: 380, y: 540, w: 240, h: 56 },
    { id: 'map', x: 660, y: 540, w: 240, h: 56 },
  ];
}
