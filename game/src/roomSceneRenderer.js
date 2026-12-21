// The room itself, drawn in canvas. One bright flooded vault in a single frame: a brass vault door
// with three locks at its centre, portholes of sea, shelves of tools, paintings with hidden numbers,
// pipes and chains, and the tide climbing the wall in front of it all.

import {
  STAGE,
  PALETTE,
  roundedRectPath,
  drawPlate,
  drawBrassPlate,
  drawOutlinedText,
  drawRule,
  drawRivet,
  drawRivetRow,
  drawLampGlow,
  verticalGradient,
  clippedTo,
  wobble,
} from './artPaletteBrassTeal.js';
import { waterlineForNotch, NOTCH_COUNT } from './tideHeights24FloodingRoom.js';
import { ROOM_HOTSPOTS } from './roomSimulationStateMachine.js';
import { LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST } from './lockOrders12RotatingSequence.js';
import { isToolReachable } from './inventory36Tools.js';

/** The door's own frame in the room. */
export const DOOR_FRAME = { x: 420, y: 150, width: 440, height: 510 };

/** The hatch at the top of the door, the way out. */
export const HATCH_CIRCLE = { x: 640, y: 274, radius: 70 };

/** The keypad panel on the door face. */
export const KEYPAD_PANEL = { x: 448, y: 330, width: 138, height: 172 };

/** The dial on the door face. */
export const DIAL_CIRCLE = { x: 748, y: 410, radius: 74 };

/** The winch lever and its chain, low on the door. */
export const WINCH_PANEL = { x: 448, y: 512, width: 128, height: 116 };

/** The chain plaque that carries the pull count. */
export const PLAQUE_PANEL = { x: 632, y: 500, width: 158, height: 92 };

/** The vertical tide gauge on the right wall. */
export const GAUGE_TUBE = { x: 1204, y: 132, width: 42, height: 528 };

/** The floor line the water climbs from. */
export const ROOM_FLOOR_Y = 700;

/** The three lock lamps under the door face, in door order. */
const LOCK_LAMP_ORDER = [LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST];

/** Draw the whole room for one state, at one moment of the clock. */
export function drawRoomScene(context, state, hud, clockSeconds) {
  const chamber = state.chamber;
  context.save();
  context.clearRect(0, 0, STAGE.width, STAGE.height);
  drawBackWall(context, chamber);
  drawBrickCourses(context, chamber);
  drawCeilingBeam(context, clockSeconds);
  drawLeftWallProps(context, state, hud, clockSeconds);
  drawRightWallProps(context, state, hud, clockSeconds);
  drawPipeRuns(context, clockSeconds);
  drawHangingChains(context, clockSeconds);
  drawRoomDressing(context, state, clockSeconds);
  drawVaultDoor(context, state, hud, clockSeconds);
  drawFloorPlanks(context, chamber);
  drawCrate(context, state, hud);
  drawFloodedGrate(context, state, hud, clockSeconds);
  drawRisingWater(context, state, hud, clockSeconds);
  drawFloatingBottle(context, state, hud, clockSeconds);
  drawTideGaugeTube(context, state, hud);
  drawLampGlow(context, 640, 96, 560, 0.62);
  drawLampGlow(context, 140, 700, 340, 0.36);
  drawLampGlow(context, 1140, 690, 340, 0.34);
  drawDustMotes(context, clockSeconds);
  drawHotspotHints(context, state, hud, clockSeconds);
  context.restore();
}

/** The teal back wall, brightest behind the door where the lamps are. */
function drawBackWall(context, chamber) {
  const wall = verticalGradient(context, 0, ROOM_FLOOR_Y, chamber.wallTop, chamber.wallLow);
  context.fillStyle = wall;
  context.fillRect(0, 0, STAGE.width, ROOM_FLOOR_Y);
  context.fillStyle = 'rgba(170, 245, 228, 0.10)';
  context.fillRect(0, 0, STAGE.width, ROOM_FLOOR_Y);
  const centre = context.createRadialGradient(640, 380, 60, 640, 400, 620);
  centre.addColorStop(0, 'rgba(132, 240, 222, 0.30)');
  centre.addColorStop(1, 'rgba(8, 40, 46, 0)');
  context.fillStyle = centre;
  context.fillRect(0, 0, STAGE.width, ROOM_FLOOR_Y);
  const warm = context.createLinearGradient(0, 92, 0, 470);
  warm.addColorStop(0, 'rgba(255, 198, 122, 0.18)');
  warm.addColorStop(1, 'rgba(255, 198, 122, 0)');
  context.fillStyle = warm;
  context.fillRect(0, 92, STAGE.width, 380);
}

/** Brick courses with salt bloom, so the wall is never a flat colour. */
function drawBrickCourses(context, chamber) {
  context.save();
  context.globalAlpha = 0.26;
  const brickHeight = 34;
  for (let row = 0; row < 18; row += 1) {
    const y = 96 + row * brickHeight;
    const offset = row % 2 === 0 ? 0 : 46;
    context.strokeStyle = row % 3 === 0 ? 'rgba(150, 235, 220, 0.35)' : 'rgba(4, 30, 34, 0.5)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(STAGE.width, y);
    context.stroke();
    for (let column = 0; column < 15; column += 1) {
      const x = offset + column * 92;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x, y + brickHeight);
      context.stroke();
    }
  }
  context.globalAlpha = 0.5;
  for (let patch = 0; patch < 14; patch += 1) {
    const x = 40 + wobble(chamber.ordinal, patch) * 1180;
    const y = 120 + wobble(chamber.ordinal + 9, patch) * 480;
    const radius = 14 + wobble(chamber.ordinal + 21, patch) * 34;
    const bloom = context.createRadialGradient(x, y, 2, x, y, radius);
    bloom.addColorStop(0, 'rgba(226, 250, 240, 0.30)');
    bloom.addColorStop(1, 'rgba(226, 250, 240, 0)');
    context.fillStyle = bloom;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

/** The ceiling beam and its three lanterns, the room's warm light. */
function drawCeilingBeam(context, clockSeconds) {
  const beam = verticalGradient(context, 0, 70, '#123c44', '#0a2a31');
  context.fillStyle = beam;
  context.fillRect(0, 0, STAGE.width, 70);
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(0, 68);
  context.lineTo(STAGE.width, 68);
  context.stroke();
  drawRivetRow(context, 30, 34, 26, 48, 4);
  for (const [index, x] of [560, 640, 720].entries()) {
    const sway = Math.sin(clockSeconds * 1.2 + index) * 3;
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(x, 68);
    context.lineTo(x + sway, 92);
    context.stroke();
    drawLampGlow(context, x + sway, 104, 74, 0.6);
    drawPlate(context, x - 16 + sway, 92, 32, 26, 8, PALETTE.brass, PALETTE.brassShade, 2);
    context.fillStyle = PALETTE.lamp;
    context.beginPath();
    context.arc(x + sway, 104, 9, 0, Math.PI * 2);
    context.fill();
  }
}

/** The left wall: a porthole of sea, the sea painting, the tide table, the scrawl and the anchor. */
function drawLeftWallProps(context, state, hud, clockSeconds) {
  drawPorthole(context, 80, 110, 60, clockSeconds, 0.4);
  drawSeaPainting(context, 210, 200, 170, 150, state, hud);
  drawTideTable(context, 60, 380, 130, 120, state);
  drawSaltScrawl(context, 250, 400, 140, 120, state, hud, clockSeconds);
  drawAnchorPlaque(context, 60, 540, 130, 100);
  drawShelfUnit(context, 250, 540, 130, 150, state, hud);
}

/** The right wall: the second porthole, the salt ledger shelf and the desk. */
function drawRightWallProps(context, state, hud, clockSeconds) {
  drawPorthole(context, 1080, 110, 60, clockSeconds, 2.1);
  drawLedgerShelf(context, 900, 340, 200, 140, state, hud);
  drawDesk(context, 900, 500, 200, 140, state, hud);
}

/** A brass porthole with green sea, a fish and rising bubbles behind the glass. */
function drawPorthole(context, x, y, radius, clockSeconds, phase) {
  context.save();
  const outer = context.createRadialGradient(x - radius * 0.4, y - radius * 0.4, radius * 0.2, x, y, radius);
  outer.addColorStop(0, PALETTE.brassBright);
  outer.addColorStop(1, PALETTE.brassDark);
  context.fillStyle = outer;
  context.beginPath();
  context.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
  context.fill();
  const inner = radius - 14;
  const sea = context.createLinearGradient(x, y, x, y + radius * 2);
  sea.addColorStop(0, '#63d8c8');
  sea.addColorStop(0.55, '#1f8f96');
  sea.addColorStop(1, '#0b4a58');
  context.fillStyle = sea;
  context.beginPath();
  context.arc(x + radius, y + radius, inner, 0, Math.PI * 2);
  context.fill();
  context.save();
  context.beginPath();
  context.arc(x + radius, y + radius, inner, 0, Math.PI * 2);
  context.clip();
  for (let bubble = 0; bubble < 5; bubble += 1) {
    const rise = ((clockSeconds * 16 + bubble * 26 + phase * 20) % (inner * 2)) - inner;
    const bx = x + radius - 22 + wobble(bubble, phase) * 44;
    context.fillStyle = 'rgba(220, 255, 250, 0.55)';
    context.beginPath();
    context.arc(bx, y + radius + rise, 3 + (bubble % 3), 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = 'rgba(24, 70, 78, 0.9)';
  context.beginPath();
  context.ellipse(x + radius + Math.sin(clockSeconds * 0.8 + phase) * 8, y + radius + 8, 16, 7, 0, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(x + radius + 14, y + radius + 8);
  context.lineTo(x + radius + 26, y + radius + 2);
  context.lineTo(x + radius + 26, y + radius + 14);
  context.closePath();
  context.fill();
  context.restore();
  for (let bolt = 0; bolt < 8; bolt += 1) {
    const angle = (bolt / 8) * Math.PI * 2;
    drawRivet(context, x + radius + Math.cos(angle) * (radius - 6), y + radius + Math.sin(angle) * (radius - 6), 4);
  }
  context.restore();
}

/** The sea painting, a clue hidden in plain sight: a wave with digits daubed in its curl. */
function drawSeaPainting(context, x, y, width, height, state, hud) {
  context.save();
  context.fillStyle = PALETTE.brassDark;
  context.fillRect(x - 8, y - 8, width + 16, height + 16);
  context.strokeStyle = PALETTE.brassBright;
  context.lineWidth = 3;
  context.strokeRect(x - 4, y - 4, width + 8, height + 8);
  clippedTo(context, x, y, width, height, 2, (inner) => {
    const sky = inner.createLinearGradient(x, y, x, y + height);
    sky.addColorStop(0, '#2b7f8c');
    sky.addColorStop(0.6, '#154f5c');
    sky.addColorStop(1, '#0a3038');
    inner.fillStyle = sky;
    inner.fillRect(x, y, width, height);
    inner.strokeStyle = '#7fd8c8';
    inner.lineWidth = 4;
    for (let wave = 0; wave < 3; wave += 1) {
      inner.beginPath();
      const baseY = y + height * 0.55 + wave * 18;
      inner.moveTo(x + 6, baseY);
      for (let step = 0; step <= 8; step += 1) {
        const px = x + 6 + (step / 8) * (width - 12);
        const py = baseY + Math.sin(step * 1.1 + wave) * 9;
        inner.lineTo(px, py);
      }
      inner.stroke();
    }
    inner.fillStyle = PALETTE.cream;
    inner.font = '700 30px "Trebuchet MS", sans-serif';
    inner.textAlign = 'center';
    inner.fillText(hud.keypadCode.slice(0, 1), x + width * 0.3, y + height * 0.34);
    inner.fillText(hud.keypadCode.slice(2, 3), x + width * 0.68, y + height * 0.34);
    inner.font = '600 12px "Trebuchet MS", sans-serif';
    inner.fillStyle = 'rgba(246, 236, 214, 0.85)';
    inner.fillText('the wave curls twice', x + width / 2, y + height - 12);
  });
  if (state.cluesFound.some((id) => id.endsWith('-clue-keypad'))) {
    context.strokeStyle = PALETTE.good;
    context.lineWidth = 3;
    context.strokeRect(x - 10, y - 10, width + 20, height + 20);
  }
  context.restore();
}

/** The tide table, a chart of the room's own twenty four notches. */
function drawTideTable(context, x, y, width, height, state) {
  context.save();
  drawPlate(context, x, y, width, height, 6, PALETTE.paper, PALETTE.brassShade, 3);
  context.fillStyle = 'rgba(60, 50, 30, 0.85)';
  context.font = '600 13px "Trebuchet MS", sans-serif';
  context.textAlign = 'center';
  context.fillText('TIDE TABLE', x + width / 2, y + 20);
  for (let notch = 1; notch <= NOTCH_COUNT; notch += 1) {
    const column = (notch - 1) % 8;
    const row = Math.floor((notch - 1) / 8);
    const cx = x + 16 + column * 14;
    const cy = y + 34 + row * 24;
    context.fillStyle = notch <= state.notch ? PALETTE.tealLight : 'rgba(90, 80, 60, 0.32)';
    context.fillRect(cx, cy, 8, 17);
  }
  context.fillStyle = 'rgba(60, 50, 30, 0.8)';
  context.font = '600 12px "Trebuchet MS", sans-serif';
  context.fillText(`${state.notch} of 24 notches`, x + width / 2, y + height - 12);
  context.restore();
}

/** The salt scrawl: a bloom on the wall that only the UV torch turns into digits. */
function drawSaltScrawl(context, x, y, width, height, state, hud, clockSeconds) {
  context.save();
  if (state.uvRevealed) {
    const pulse = 0.55 + 0.45 * Math.sin(clockSeconds * 2.4);
    const glow = context.createRadialGradient(x + width / 2, y + height / 2, 8, x + width / 2, y + height / 2, width * 0.85);
    glow.addColorStop(0, `rgba(170, 130, 255, ${0.6 * pulse})`);
    glow.addColorStop(1, 'rgba(120, 80, 255, 0)');
    context.fillStyle = glow;
    context.fillRect(x - 20, y - 20, width + 40, height + 40);
    drawOutlinedText(context, hud.keypadCode.slice(4, 5), x + width * 0.34, y + height * 0.44, '700 44px "Trebuchet MS", sans-serif', '#efe2ff', 'center', 'rgba(40, 20, 70, 0.9)', 5);
    drawOutlinedText(context, hud.keypadCode.slice(6, 7), x + width * 0.68, y + height * 0.44, '700 44px "Trebuchet MS", sans-serif', '#efe2ff', 'center', 'rgba(40, 20, 70, 0.9)', 5);
    drawOutlinedText(context, 'UV TORCH ON', x + width / 2, y + height - 16, '700 15px "Trebuchet MS", sans-serif', PALETTE.violet, 'center');
  } else {
    context.fillStyle = 'rgba(220, 245, 235, 0.22)';
    for (let patch = 0; patch < 6; patch += 1) {
      const px = x + 16 + wobble(patch, 3) * (width - 32);
      const py = y + 16 + wobble(patch, 9) * (height - 32);
      context.beginPath();
      context.arc(px, py, 10 + wobble(patch, 5) * 12, 0, Math.PI * 2);
      context.fill();
    }
    drawOutlinedText(context, 'salt bloom', x + width / 2, y + height / 2, '600 16px "Trebuchet MS", sans-serif', 'rgba(226, 250, 240, 0.7)', 'center');
  }
  context.restore();
}

/** The anchor plaque, a cast brass plate with an anchor on it. */
function drawAnchorPlaque(context, x, y, width, height) {
  context.save();
  drawBrassPlate(context, x, y, width, height, 8, 0);
  drawOutlinedText(context, 'ANCHOR', x + width / 2, y + 22, '700 16px "Trebuchet MS", sans-serif', PALETTE.ink, 'center', 'rgba(255, 240, 200, 0.5)', 2);
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(x + width / 2, y + 38);
  context.lineTo(x + width / 2, y + height - 18);
  context.moveTo(x + width / 2 - 22, y + height - 28);
  context.quadraticCurveTo(x + width / 2, y + height - 6, x + width / 2 + 22, y + height - 28);
  context.moveTo(x + width / 2 - 14, y + 44);
  context.lineTo(x + width / 2 + 14, y + 44);
  context.stroke();
  context.restore();
}

/** A wall shelf of tools, drawn with one glyph for each tool the chamber stocks. */
function drawShelfUnit(context, x, y, width, height, state, hud) {
  context.save();
  const board = verticalGradient(context, y, y + height, '#5a3d1e', '#33210f');
  drawPlate(context, x - 6, y - 6, width + 12, height + 12, 6, board, '#241608', 3);
  for (let shelf = 0; shelf < 2; shelf += 1) {
    const sy = y + shelf * 74;
    const plank = verticalGradient(context, sy + 54, sy + 70, '#d2a25c', '#7d5320');
    drawPlate(context, x - 4, sy + 54, width + 8, 14, 3, plank, PALETTE.brassShade, 2);
    context.fillStyle = 'rgba(255, 240, 200, 0.35)';
    context.fillRect(x - 2, sy + 56, width + 4, 3);
    drawRivetRow(context, x + 10, sy + 61, 5, 26, 3);
  }
  context.strokeStyle = 'rgba(255, 226, 170, 0.18)';
  context.lineWidth = 2;
  for (let nail = 0; nail < 4; nail += 1) {
    context.beginPath();
    context.moveTo(x + 4, y + 6 + nail * 34);
    context.lineTo(x + width - 4, y + 6 + nail * 34);
    context.stroke();
  }
  for (const tool of state.escape.tools) {
    const taken = state.inventory.some((held) => held.id === tool.id);
    const drowned = !taken && !isToolReachable(tool, state.notch);
    const slotX = x + 22 + (tool.index % 3) * 40;
    const slotY = tool.shelf === 'high' ? y + 8 : y + 78;
    context.globalAlpha = taken ? 0.42 : drowned ? 0.3 : 1;
    if (!taken && !drowned) drawLampGlow(context, slotX, slotY + 20, 26, 0.25);
    drawToolGlyph(context, slotX, slotY + 20, tool.kind, taken || drowned);
    context.globalAlpha = 1;
    if (drowned) {
      drawPlate(context, slotX - 17, slotY + 24, 34, 10, 3, 'rgba(96, 30, 26, 0.92)', 'rgba(255, 170, 150, 0.6)', 1);
      drawOutlinedText(context, `UNDER ${tool.drownedAtNotch}`, slotX, slotY + 29, '700 8px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.5)', 1);
    }
    if (taken) {
      context.strokeStyle = 'rgba(226, 250, 240, 0.28)';
      context.lineWidth = 2;
      context.setLineDash([4, 4]);
      roundedRectPath(context, slotX - 14, slotY + 2, 28, 36, 6);
      context.stroke();
      context.setLineDash([]);
    }
  }
  drawOutlinedText(context, 'TOOLS', x + width / 2, y - 14, '700 12px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.6)', 2);
  context.restore();
}

/** A small glyph for each kind of tool, so the shelf reads at a glance. */
function drawToolGlyph(context, x, y, kind, taken) {
  context.save();
  context.strokeStyle = taken ? 'rgba(200, 230, 220, 0.4)' : PALETTE.brassBright;
  context.fillStyle = taken ? 'rgba(200, 230, 220, 0.3)' : PALETTE.brass;
  context.lineWidth = 4;
  if (kind === 'uv-torch') {
    context.fillRect(x - 8, y - 2, 16, 22);
    context.beginPath();
    context.arc(x, y - 8, 9, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.violet;
    context.beginPath();
    context.moveTo(x - 12, y - 16);
    context.lineTo(x + 12, y - 16);
    context.stroke();
  } else if (kind === 'chain-hook') {
    context.beginPath();
    context.arc(x, y + 6, 9, Math.PI * 0.2, Math.PI * 1.6);
    context.stroke();
    context.beginPath();
    context.moveTo(x, y - 4);
    context.lineTo(x, y - 18);
    context.stroke();
  } else {
    context.beginPath();
    context.arc(x, y, 10, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(x - 10, y);
    context.lineTo(x - 16, y + 10);
    context.moveTo(x + 10, y);
    context.lineTo(x + 16, y + 10);
    context.stroke();
  }
  context.restore();
}

/** The salt ledger shelf, a row of ledgers with one open on a brass stand. */
function drawLedgerShelf(context, x, y, width, height, state, hud) {
  context.save();
  context.fillStyle = PALETTE.brassDark;
  context.fillRect(x, y + height - 18, width, 18);
  context.fillStyle = 'rgba(255, 226, 170, 0.3)';
  context.fillRect(x, y + height - 18, width, 4);
  for (let book = 0; book < 7; book += 1) {
    const bx = x + 8 + book * 28;
    const bh = 54 + (book % 3) * 8;
    context.fillStyle = book % 2 === 0 ? '#8c3f2c' : '#2f5f4a';
    context.fillRect(bx, y + height - 18 - bh, 20, bh);
    context.fillStyle = 'rgba(246, 236, 214, 0.55)';
    context.fillRect(bx + 4, y + height - 18 - bh + 10, 12, 3);
  }
  context.fillStyle = PALETTE.paper;
  context.beginPath();
  context.moveTo(x + width - 84, y + 24);
  context.lineTo(x + width - 8, y + 32);
  context.lineTo(x + width - 8, y + 94);
  context.lineTo(x + width - 84, y + 86);
  context.closePath();
  context.fill();
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 2;
  context.stroke();
  context.fillStyle = 'rgba(60, 50, 30, 0.85)';
  context.font = '700 12px "Trebuchet MS", sans-serif';
  context.textAlign = 'center';
  context.fillText('LEDGER', x + width - 46, y + 48);
  context.font = '700 17px "Consolas", monospace';
  context.fillText(hud.dialReadout, x + width - 46, y + 74);
  context.restore();
}

/** The desk with the blotter, where the tide table was written. */
function drawDesk(context, x, y, width, height, state, hud) {
  context.save();
  context.fillStyle = '#6b4a2a';
  context.fillRect(x, y + height - 46, width, 46);
  context.fillStyle = '#8a6136';
  context.fillRect(x, y + height - 46, width, 10);
  drawRivetRow(context, x + 14, y + height - 24, 6, 34, 3);
  context.fillStyle = PALETTE.paper;
  context.save();
  context.translate(x + 30, y + 22);
  context.rotate(-0.04);
  context.fillRect(0, 0, 120, 74);
  context.fillStyle = 'rgba(60, 50, 30, 0.7)';
  for (let line = 0; line < 5; line += 1) context.fillRect(8, 14 + line * 12, 104 - line * 8, 2);
  context.restore();
  drawPlate(context, x + 26, y + height - 40, 40, 22, 6, PALETTE.brass, PALETTE.brassShade, 2);
  context.fillStyle = PALETTE.lamp;
  context.beginPath();
  context.arc(x + 46, y + height - 29, 5, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** Two steam pipes across the right wall, with a valve wheel. */
function drawPipeRuns(context, clockSeconds) {
  context.save();
  for (const [index, y] of [262, 300].entries()) {
    const pipe = verticalGradient(context, y - 10, y + 10, '#d9a05a', '#8a5a24');
    context.fillStyle = pipe;
    context.fillRect(880, y - 10, 360, 20);
    context.strokeStyle = 'rgba(255, 226, 170, 0.4)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(880, y - 7);
    context.lineTo(1240, y - 7);
    context.stroke();
    for (let joint = 0; joint < 5; joint += 1) drawRivet(context, 910 + joint * 70, y, 3);
    if (index === 0) {
      context.strokeStyle = PALETTE.brassBright;
      context.lineWidth = 5;
      context.beginPath();
      context.arc(1120, y, 18, 0, Math.PI * 2);
      context.stroke();
      for (let spoke = 0; spoke < 4; spoke += 1) {
        const angle = (spoke / 4) * Math.PI + clockSeconds * 0.15;
        context.beginPath();
        context.moveTo(1120, y);
        context.lineTo(1120 + Math.cos(angle) * 16, y + Math.sin(angle) * 16);
        context.stroke();
      }
    }
  }
  context.restore();
}

/** Chains hanging from the ceiling either side of the door. */
function drawHangingChains(context, clockSeconds) {
  context.save();
  context.strokeStyle = 'rgba(206, 218, 218, 0.7)';
  context.lineWidth = 4;
  for (const [x, links] of [[396, 15], [884, 12]]) {
    const sway = Math.sin(clockSeconds * 0.9 + x) * 4;
    for (let link = 0; link < links; link += 1) {
      const ly = 74 + link * 18;
      context.beginPath();
      context.ellipse(x + sway * (link / 14), ly, 6, 9, 0, 0, Math.PI * 2);
      context.stroke();
    }
  }
  context.restore();
}

/** The vault door: a heavy brass plate with three locks, the hatch, the keypad, the dial and the winch. */
function drawVaultDoor(context, state, hud, clockSeconds) {
  const { x, y, width, height } = DOOR_FRAME;
  context.save();
  const outer = verticalGradient(context, y, y + height, '#ffd68c', '#9a6a26');
  drawPlate(context, x - 14, y - 14, width + 28, height + 28, 26, outer, PALETTE.brassShade, 6);
  context.strokeStyle = 'rgba(255, 240, 200, 0.5)';
  context.lineWidth = 2;
  roundedRectPath(context, x - 6, y - 6, width + 12, height + 12, 20);
  context.stroke();
  for (let rivet = 0; rivet < 14; rivet += 1) {
    drawRivet(context, x - 14 + (rivet / 13) * (width + 28), y - 14, 5);
    drawRivet(context, x - 14 + (rivet / 13) * (width + 28), y + height + 14, 5);
  }
  for (let rivet = 0; rivet < 18; rivet += 1) {
    drawRivet(context, x - 14, y - 14 + (rivet / 17) * (height + 28), 5);
    drawRivet(context, x + width + 14, y - 14 + (rivet / 17) * (height + 28), 5);
  }
  const face = verticalGradient(context, y, y + height, '#dca34e', '#7d5622');
  drawPlate(context, x, y, width, height, 18, face, PALETTE.brassShade, 4);
  drawPlate(context, x + 18, y + 18, width - 36, height - 36, 12, 'rgba(60, 38, 12, 0.35)', 'rgba(255, 226, 170, 0.28)', 2);
  drawDoorNamePlate(context, state);
  drawDoorEngraving(context, state);
  drawDoorBolts(context, state, clockSeconds);
  drawHatchWheel(context, state, hud, clockSeconds);
  drawKeypadLock(context, state, hud, clockSeconds);
  drawDialLock(context, state, hud, clockSeconds);
  drawWinchLock(context, state, hud, clockSeconds);
  drawChainPlaque(context, state, hud);
  drawLockLamps(context, state);
  context.restore();
}

/** The final hatch, a spoked brass wheel that turns green when the three bolts are out. */
function drawHatchWheel(context, state, hud, clockSeconds) {
  const { x, y, radius } = HATCH_CIRCLE;
  const open = hud.hatchReady;
  context.save();
  context.shadowColor = open ? 'rgba(124, 224, 163, 0.9)' : 'rgba(0, 0, 0, 0.4)';
  context.shadowBlur = open ? 34 : 10;
  const ring = context.createRadialGradient(x - 20, y - 24, 10, x, y, radius);
  ring.addColorStop(0, '#ffe3a4');
  ring.addColorStop(0.7, open ? '#8fe0b0' : '#d29a44');
  ring.addColorStop(1, open ? '#2f8f6a' : '#8a5c1f');
  context.fillStyle = ring;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 4;
  context.stroke();
  context.strokeStyle = open ? '#1f6b4c' : PALETTE.brassShade;
  context.lineWidth = 6;
  context.beginPath();
  context.arc(x, y, radius - 6, 0, Math.PI * 2);
  context.stroke();
  const turn = open ? clockSeconds * 0.35 : 0;
  context.strokeStyle = open ? '#0f4a33' : PALETTE.brassShade;
  context.lineWidth = 9;
  for (let spoke = 0; spoke < 6; spoke += 1) {
    const angle = (spoke / 6) * Math.PI * 2 + turn;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + Math.cos(angle) * (radius - 12), y + Math.sin(angle) * (radius - 12));
    context.stroke();
  }
  drawPlate(context, x - 20, y - 20, 40, 40, 20, open ? '#1f6b4c' : PALETTE.brassDark, PALETTE.brassShade, 3);
  drawOutlinedText(context, 'HATCH', x, y + radius + 20, '700 22px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.cream, 'center', 'rgba(30, 18, 4, 0.9)', 4);
  context.restore();
}

/** The brass keypad: a display window and twelve buttons that a mouse can press. */
function drawKeypadLock(context, state, hud, clockSeconds) {
  const { x, y, width, height } = KEYPAD_PANEL;
  const open = state.locks[LOCK_KEYPAD].open;
  context.save();
  drawPlate(context, x, y, width, height, 10, open ? 'rgba(24, 92, 62, 0.92)' : 'rgba(30, 22, 8, 0.9)', open ? PALETTE.good : PALETTE.brassShade, 3);
  drawOutlinedText(context, 'CIPHER', x + width / 2, y + 16, '700 15px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  drawPlate(context, x + 10, y + 25, width - 20, 24, 5, '#0c1f18', '#4f7a5a', 2);
  drawOutlinedText(context, open ? 'OPEN' : hud.keypadTyped, x + width / 2, y + 37, '700 17px "Consolas", monospace', open ? PALETTE.good : '#9ff0c8', 'center', 'rgba(0, 0, 0, 0.8)', 3);
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'OK'];
  keys.forEach((key, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const bx = x + 10 + column * ((width - 20) / 3);
    const by = y + 52 + row * 29;
    const bw = (width - 20) / 3 - 5;
    drawPlate(context, bx, by, bw, 25, 4, key.length > 1 ? '#7c4a24' : PALETTE.brass, PALETTE.brassShade, 2);
    drawOutlinedText(context, key, bx + bw / 2, by + 12, '700 14px "Trebuchet MS", sans-serif', key.length > 1 ? PALETTE.cream : '#2a1a06', 'center', 'rgba(255, 240, 200, 0.35)', 2);
  });
  context.restore();
}

/** The tumbler dial: a ring of numbers, a needle, and the reading window above it. */
function drawDialLock(context, state, hud, clockSeconds) {
  const { x, y, radius } = DIAL_CIRCLE;
  const open = state.locks[LOCK_DIAL].open;
  context.save();
  const face = context.createRadialGradient(x - 18, y - 22, 8, x, y, radius);
  face.addColorStop(0, '#f6d9a0');
  face.addColorStop(0.72, open ? '#7fd6a8' : '#d6a24c');
  face.addColorStop(1, open ? '#1f6b4c' : '#8a5c1f');
  context.fillStyle = face;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 5;
  context.stroke();
  context.strokeStyle = 'rgba(60, 38, 12, 0.7)';
  context.lineWidth = 2;
  for (let tick = 0; tick < 20; tick += 1) {
    const angle = (tick / 20) * Math.PI * 2 - Math.PI / 2;
    context.beginPath();
    context.moveTo(x + Math.cos(angle) * (radius - 6), y + Math.sin(angle) * (radius - 6));
    context.lineTo(x + Math.cos(angle) * (radius - (tick % 5 === 0 ? 18 : 12)), y + Math.sin(angle) * (radius - (tick % 5 === 0 ? 18 : 12)));
    context.stroke();
  }
  context.fillStyle = '#3a2408';
  context.font = '700 13px "Trebuchet MS", sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (let number = 1; number <= 20; number += 5) {
    const angle = ((number - 1) / 20) * Math.PI * 2 - Math.PI / 2;
    context.fillText(String(number), x + Math.cos(angle) * (radius - 32), y + Math.sin(angle) * (radius - 32));
  }
  const needle = hud.needleRadians - Math.PI / 2;
  context.strokeStyle = open ? '#0f4a33' : '#5a2f0c';
  context.lineWidth = 6;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + Math.cos(needle) * (radius - 22), y + Math.sin(needle) * (radius - 22));
  context.stroke();
  drawPlate(context, x - 13, y - 13, 26, 26, 13, PALETTE.brassDark, PALETTE.brassShade, 3);
  drawPlate(context, x - 52, y - radius - 30, 104, 26, 6, '#0c1f18', '#4f7a5a', 2);
  drawOutlinedText(context, open ? 'OPEN' : hud.dialReadout, x, y - radius - 17, '700 17px "Consolas", monospace', open ? PALETTE.good : '#9ff0c8', 'center', 'rgba(0, 0, 0, 0.8)', 3);
  context.restore();
}

/** The winch panel: a hook chip, one pip per honest pull, and the chain taking the strain. */
function drawWinchLock(context, state, hud, clockSeconds) {
  const { x, y, width, height } = WINCH_PANEL;
  const open = state.locks[LOCK_HOIST].open;
  const needed = state.locks[LOCK_HOIST].mechanism.answer;
  context.save();
  drawPlate(context, x, y, width, height, 10, 'rgba(30, 22, 8, 0.85)', open ? PALETTE.good : PALETTE.brassShade, 3);
  drawOutlinedText(context, 'WINCH', x + width / 2, y + 16, '700 15px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.brassBright, 'center', 'rgba(0, 0, 0, 0.6)', 3);
  const hookReady = hud.hasHook || open;
  drawPlate(context, x + 12, y + 22, width - 24, 14, 4, hookReady ? 'rgba(24, 96, 68, 0.9)' : 'rgba(96, 56, 24, 0.9)', hookReady ? PALETTE.good : PALETTE.warn, 1);
  drawOutlinedText(context, hookReady ? 'HOOK SET' : 'HOOK NEEDED', x + width / 2, y + 32, '700 9px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.5)', 1);
  const pipWidth = 12;
  const pipGap = 5;
  const pipStart = x + width / 2 - (needed * pipWidth + (needed - 1) * pipGap) / 2;
  for (let pip = 0; pip < needed; pip += 1) {
    const filled = open || pip < state.hoistPulls;
    drawPlate(context, pipStart + pip * (pipWidth + pipGap), y + 42, pipWidth, 9, 3, filled ? PALETTE.good : 'rgba(12, 10, 6, 0.9)', filled ? PALETTE.good : PALETTE.brassShade, 1);
  }
  context.strokeStyle = 'rgba(220, 228, 228, 0.85)';
  context.lineWidth = 3;
  const lift = open ? 0 : (1 - hud.chainProgress) * 18;
  for (let link = 0; link < 5; link += 1) {
    context.beginPath();
    context.ellipse(x + width / 2, y + 62 + link * 9 - lift, 4, 6, 0, 0, Math.PI * 2);
    context.stroke();
  }
  const drumY = y + 96 - (open ? 8 : 0);
  drawPlate(context, x + 22, drumY, width - 44, 14, 6, PALETTE.brass, PALETTE.brassShade, 2);
  drawOutlinedText(context, `${state.hoistPulls} / ${needed} PULLS`, x + width / 2, y + height - 4, '700 11px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.cream, 'center', 'rgba(0, 0, 0, 0.7)', 3);
  context.restore();
}

/** The chain plaque that carries the pull count in plain sight. */
function drawChainPlaque(context, state, hud) {
  const { x, y, width, height } = PLAQUE_PANEL;
  const mechanism = state.locks[LOCK_HOIST].mechanism;
  context.save();
  drawBrassPlate(context, x, y, width, height, 8, 0);
  drawOutlinedText(context, 'CHAIN PLAQUE', x + width / 2, y + 18, '700 14px "Trebuchet MS", sans-serif', PALETTE.ink, 'center', 'rgba(255, 240, 200, 0.4)', 2);
  drawOutlinedText(context, `${mechanism.answer} PULLS`, x + width / 2, y + 46, '700 30px "Trebuchet MS", sans-serif', '#3a2408', 'center', 'rgba(255, 240, 200, 0.4)', 2);
  drawOutlinedText(context, 'then the chain slips', x + width / 2, y + 72, '600 13px "Trebuchet MS", sans-serif', 'rgba(58, 36, 8, 0.8)', 'center', 'rgba(255, 240, 200, 0.35)', 2);
  context.restore();
}

/** Three lock lamps along the bottom of the door, red when shut and green when open. */
function drawLockLamps(context, state) {
  const names = ['CIPHER', 'DIAL', 'WINCH'];
  const numerals = ['I', 'II', 'III'];
  const baseY = 636;
  LOCK_LAMP_ORDER.forEach((lockId, index) => {
    const x = 450 + index * 138;
    const open = state.locks[lockId].open;
    drawPlate(context, x, baseY, 128, 30, 6, 'rgba(18, 14, 6, 0.88)', open ? PALETTE.good : PALETTE.brassShade, 2);
    context.fillStyle = open ? PALETTE.good : '#7a2f24';
    context.beginPath();
    context.arc(x + 16, baseY + 15, 7, 0, Math.PI * 2);
    context.fill();
    if (open) {
      context.shadowColor = PALETTE.good;
      context.shadowBlur = 14;
      context.beginPath();
      context.arc(x + 16, baseY + 15, 7, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    }
    drawOutlinedText(context, `${numerals[index]} ${names[index]}`, x + 30, baseY + 15, '700 14px "Trebuchet MS", sans-serif', open ? PALETTE.good : PALETTE.cream, 'left', 'rgba(0, 0, 0, 0.7)', 3);
  });
}

/** The floor planks, drawn above the water line and under it. */
function drawFloorPlanks(context, chamber) {
  context.save();
  const floor = verticalGradient(context, ROOM_FLOOR_Y - 8, 800, '#8a6136', '#4a3220');
  context.fillStyle = floor;
  context.fillRect(0, ROOM_FLOOR_Y - 8, STAGE.width, 108);
  context.strokeStyle = 'rgba(40, 26, 12, 0.55)';
  context.lineWidth = 2;
  for (let plank = 0; plank < 9; plank += 1) {
    const x = plank * 146;
    context.beginPath();
    context.moveTo(x, ROOM_FLOOR_Y - 8);
    context.lineTo(x - 30, 800);
    context.stroke();
  }
  context.strokeStyle = 'rgba(255, 226, 170, 0.3)';
  context.beginPath();
  context.moveTo(0, ROOM_FLOOR_Y - 8);
  context.lineTo(STAGE.width, ROOM_FLOOR_Y - 8);
  context.stroke();
  context.restore();
}

/** The crate on the left of the floor, its lid painted with a decoy tally. */
function drawCrate(context, state, hud) {
  const x = 28;
  const y = 636;
  const width = 128;
  const height = 62;
  context.save();
  const wood = verticalGradient(context, y, y + height, '#b07a3e', '#6b451f');
  drawPlate(context, x, y, width, height, 4, wood, '#3f2912', 3);
  context.strokeStyle = 'rgba(60, 38, 12, 0.6)';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x + 6, y + 22);
  context.lineTo(x + width - 6, y + 22);
  context.moveTo(x + 6, y + 44);
  context.lineTo(x + width - 6, y + 44);
  context.stroke();
  drawRivetRow(context, x + 12, y + 8, 4, 34, 3);
  context.fillStyle = 'rgba(246, 236, 214, 0.8)';
  context.font = '600 12px "Trebuchet MS", sans-serif';
  context.textAlign = 'center';
  context.fillText('SALT', x + width / 2, y + 35);
  context.restore();
}

/** The flooded grate in the floor, the way the sea gets in. */
function drawFloodedGrate(context, state, hud, clockSeconds) {
  const x = 560;
  const y = 664;
  const width = 150;
  const height = 34;
  context.save();
  drawPlate(context, x, y, width, height, 5, 'rgba(20, 30, 32, 0.9)', PALETTE.brassShade, 3);
  context.strokeStyle = 'rgba(180, 220, 214, 0.55)';
  context.lineWidth = 3;
  for (let bar = 0; bar < 8; bar += 1) {
    context.beginPath();
    context.moveTo(x + 10 + bar * 18, y + 4);
    context.lineTo(x + 10 + bar * 18, y + height - 4);
    context.stroke();
  }
  if (hud.grate.submerged) {
    const gurgle = context.createRadialGradient(x + width / 2, y, 4, x + width / 2, y, 70);
    gurgle.addColorStop(0, 'rgba(150, 240, 226, 0.5)');
    gurgle.addColorStop(1, 'rgba(150, 240, 226, 0)');
    context.fillStyle = gurgle;
    context.beginPath();
    context.arc(x + width / 2, y, 70, Math.PI, Math.PI * 2);
    context.fill();
    for (let bubble = 0; bubble < 4; bubble += 1) {
      const rise = (clockSeconds * 22 + bubble * 14) % 40;
      context.fillStyle = 'rgba(226, 255, 250, 0.6)';
      context.beginPath();
      context.arc(x + 30 + bubble * 28, y - rise, 3, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

/** The tide itself: a body of teal water with a bright surface and caustics on the wall. */
function drawRisingWater(context, state, hud, clockSeconds) {
  const surfaceY = waterlineForNotch(state.notch);
  if (surfaceY >= 800) return;
  context.save();
  const body = context.createLinearGradient(0, surfaceY, 0, 800);
  body.addColorStop(0, 'rgba(126, 244, 224, 0.72)');
  body.addColorStop(0.35, 'rgba(46, 168, 172, 0.78)');
  body.addColorStop(1, 'rgba(7, 52, 62, 0.94)');
  context.fillStyle = body;
  context.beginPath();
  context.moveTo(0, surfaceY);
  for (let step = 0; step <= 32; step += 1) {
    const x = (step / 32) * STAGE.width;
    const wave = Math.sin(step * 0.6 + clockSeconds * 1.6) * 5 + Math.sin(step * 1.3 - clockSeconds * 1.1) * 3;
    context.lineTo(x, surfaceY + wave);
  }
  context.lineTo(STAGE.width, 800);
  context.lineTo(0, 800);
  context.closePath();
  context.fill();
  context.strokeStyle = 'rgba(210, 255, 246, 0.9)';
  context.lineWidth = 4;
  context.beginPath();
  for (let step = 0; step <= 32; step += 1) {
    const x = (step / 32) * STAGE.width;
    const wave = Math.sin(step * 0.6 + clockSeconds * 1.6) * 5 + Math.sin(step * 1.3 - clockSeconds * 1.1) * 3;
    if (step === 0) context.moveTo(x, surfaceY + wave);
    else context.lineTo(x, surfaceY + wave);
  }
  context.stroke();
  context.globalAlpha = 0.22;
  context.strokeStyle = '#d6fff6';
  context.lineWidth = 2;
  for (let band = 0; band < 7; band += 1) {
    const y = surfaceY + 24 + band * 34;
    if (y > 800) break;
    context.beginPath();
    for (let step = 0; step <= 24; step += 1) {
      const x = (step / 24) * STAGE.width;
      const wave = Math.sin(step * 0.5 + clockSeconds * 1.2 + band) * 6;
      if (step === 0) context.moveTo(x, y + wave);
      else context.lineTo(x, y + wave);
    }
    context.stroke();
  }
  context.globalAlpha = 0.3;
  context.fillStyle = 'rgba(200, 255, 246, 0.5)';
  for (let glint = 0; glint < 12; glint += 1) {
    const gx = wobble(glint, state.notch) * STAGE.width;
    const gy = surfaceY + 12 + wobble(glint, 7) * Math.min(220, 780 - surfaceY);
    context.beginPath();
    context.ellipse(gx, gy, 12 + wobble(glint, 3) * 16, 2, 0, 0, Math.PI * 2);
    context.fill();
  }
  drawDoorReflection(context, surfaceY, clockSeconds);
  drawSurfaceFoam(context, surfaceY, clockSeconds);
  drawFloatingDebris(context, surfaceY, clockSeconds);
  context.restore();
  drawSubmergedLockStatus(context, state, hud, surfaceY);
  drawTideLineLabel(context, surfaceY, state);
}

/** The warm light of the door falling onto the flood, so the water reads as a surface. */
function drawDoorReflection(context, surfaceY, clockSeconds) {
  if (surfaceY > 760) return;
  context.save();
  const reflection = context.createLinearGradient(0, surfaceY, 0, 800);
  reflection.addColorStop(0, 'rgba(255, 208, 136, 0.38)');
  reflection.addColorStop(0.4, 'rgba(255, 190, 110, 0.14)');
  reflection.addColorStop(1, 'rgba(255, 190, 110, 0)');
  context.fillStyle = reflection;
  context.beginPath();
  const left = DOOR_FRAME.x + 26;
  const right = DOOR_FRAME.x + DOOR_FRAME.width - 26;
  context.moveTo(left, surfaceY);
  for (let step = 0; step <= 14; step += 1) {
    const x = left + (step / 14) * (right - left);
    const ripple = Math.sin(step * 1.1 + clockSeconds * 2.4) * 3;
    context.lineTo(x, surfaceY + ripple);
  }
  context.lineTo(right + 70, 800);
  context.lineTo(left - 70, 800);
  context.closePath();
  context.fill();
  context.restore();
}

/** A foam edge of small bubbles along the waterline, so the tide has a crisp border. */
function drawSurfaceFoam(context, surfaceY, clockSeconds) {
  context.save();
  for (let bead = 0; bead < 26; bead += 1) {
    const x = ((bead * 97) % 1280) + Math.sin(clockSeconds * 1.5 + bead) * 5;
    const wave = Math.sin(x * 0.018 + clockSeconds * 1.6) * 5 + Math.sin(x * 0.041 - clockSeconds * 1.1) * 3;
    const radius = 2 + (bead % 3);
    context.fillStyle = bead % 2 === 0 ? 'rgba(236, 255, 250, 0.85)' : 'rgba(180, 240, 232, 0.6)';
    context.beginPath();
    context.arc(x, surfaceY + wave - radius * 0.4, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

/** The lock lamps and the winch again, seen through the flood, so a drowned control still reads. */
function drawSubmergedLockStatus(context, state, hud, surfaceY) {
  if (surfaceY >= 660) return;
  context.save();
  context.globalAlpha = 0.88;
  if (surfaceY < 620) drawLockLamps(context, state);
  if (surfaceY < WINCH_PANEL.y + WINCH_PANEL.height) drawWinchLock(context, state, hud, 0);
  context.globalAlpha = 1;
  context.fillStyle = 'rgba(26, 128, 138, 0.15)';
  if (surfaceY < 620) context.fillRect(440, 630, 460, 44);
  if (surfaceY < WINCH_PANEL.y + WINCH_PANEL.height) {
    context.fillRect(WINCH_PANEL.x, Math.max(WINCH_PANEL.y, surfaceY), WINCH_PANEL.width, WINCH_PANEL.y + WINCH_PANEL.height - Math.max(WINCH_PANEL.y, surfaceY));
  }
  context.restore();
  drawFloodedToolTags(context, state);
}

/** The drowned shelf tags again, over the flood, so the flooded tool and its notch stay readable. */
function drawFloodedToolTags(context, state) {
  context.save();
  for (const tool of state.escape.tools) {
    const taken = state.inventory.some((held) => held.id === tool.id);
    if (taken || isToolReachable(tool, state.notch)) continue;
    const slotX = 250 + 22 + (tool.index % 3) * 40;
    const slotY = 540 + (tool.shelf === 'high' ? 8 : 78);
    drawPlate(context, slotX - 24, slotY + 20, 48, 15, 4, 'rgba(70, 18, 16, 0.96)', 'rgba(255, 190, 170, 0.9)', 2);
    drawOutlinedText(context, `UNDER ${tool.drownedAtNotch}`, slotX, slotY + 30, '700 10px "Trebuchet MS", sans-serif', '#ffe9df', 'center', 'rgba(0, 0, 0, 0.7)', 2);
  }
  context.restore();
}

/** A small brass tag pinned to the waterline, so the water reads as a measured tide. */
function drawTideLineLabel(context, surfaceY, state) {
  const y = Math.max(96, surfaceY - 16);
  context.save();
  drawBrassPlate(context, 596, y, 140, 28, 6, 0);
  drawOutlinedText(context, `TIDE ${state.notch} / 24`, 666, y + 14, '700 15px "Trebuchet MS", sans-serif', '#2a1a06', 'center', 'rgba(255, 240, 200, 0.4)', 2);
  context.restore();
}

/** The clue bottle riding the water, with a note curled inside. */
function drawFloatingBottle(context, state, hud, clockSeconds) {
  const surfaceY = waterlineForNotch(state.notch);
  const bob = Math.sin(clockSeconds * 1.8) * 4;
  const x = 912;
  const y = surfaceY - 44 + bob;
  context.save();
  context.save();
  context.translate(x + 40, y + 20);
  context.rotate(-0.18 + Math.sin(clockSeconds * 1.2) * 0.05);
  context.fillStyle = 'rgba(190, 240, 232, 0.55)';
  context.strokeStyle = 'rgba(240, 255, 250, 0.9)';
  context.lineWidth = 3;
  roundedRectPath(context, -40, -18, 80, 36, 14);
  context.fill();
  context.stroke();
  context.fillStyle = 'rgba(246, 236, 214, 0.95)';
  roundedRectPath(context, -22, -8, 44, 16, 6);
  context.fill();
  context.strokeStyle = '#8a5c1f';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-16, -2);
  context.lineTo(16, -2);
  context.moveTo(-16, 3);
  context.lineTo(10, 3);
  context.stroke();
  context.fillStyle = PALETTE.brassDark;
  context.fillRect(34, -8, 10, 16);
  context.restore();
  drawOutlinedText(context, 'CLUE', x + 40, y + 46, '700 14px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(4, 30, 34, 0.9)', 3);
  context.restore();
}

/** The vertical tide gauge tube on the right wall, its float at the current notch. */
function drawTideGaugeTube(context, state, hud) {
  const { x, y, width, height } = GAUGE_TUBE;
  context.save();
  drawPlate(context, x - 8, y - 12, width + 16, height + 24, 10, 'rgba(10, 40, 46, 0.85)', PALETTE.brassShade, 3);
  drawPlate(context, x, y, width, height, width / 2, 'rgba(12, 52, 60, 0.9)', 'rgba(210, 255, 246, 0.6)', 2);
  const fill = height * (state.notch / NOTCH_COUNT);
  const water = context.createLinearGradient(0, y + height - fill, 0, y + height);
  water.addColorStop(0, 'rgba(120, 235, 220, 0.95)');
  water.addColorStop(1, 'rgba(24, 120, 132, 0.95)');
  context.fillStyle = water;
  context.fillRect(x + 3, y + height - fill, width - 6, fill);
  context.strokeStyle = 'rgba(210, 255, 246, 0.7)';
  context.lineWidth = 1.5;
  for (let notch = 1; notch <= NOTCH_COUNT; notch += 1) {
    const tickY = y + height - (notch / NOTCH_COUNT) * height;
    context.beginPath();
    context.moveTo(x - 4, tickY);
    context.lineTo(x + (notch % 6 === 0 ? 14 : 8), tickY);
    context.stroke();
  }
  context.fillStyle = PALETTE.brass;
  context.beginPath();
  context.arc(x + width / 2, y + height - fill, 6, 0, Math.PI * 2);
  context.fill();
  drawOutlinedText(context, `${state.notch}`, x + width / 2, y - 26, '700 22px "Trebuchet MS", sans-serif', PALETTE.cream, 'center', 'rgba(4, 30, 34, 0.9)', 4);
  context.save();
  context.translate(x + width / 2, y + height + 30);
  context.rotate(-Math.PI / 2);
  drawOutlinedText(context, 'TIDE 1 TO 24', 0, 0, '700 14px "Trebuchet MS", sans-serif', PALETTE.brassBright, 'center', 'rgba(4, 30, 34, 0.9)', 3);
  context.restore();
  context.restore();
}

/** Slow dust in the lamplight, so the room feels like air rather than a diagram. */
function drawDustMotes(context, clockSeconds) {
  context.save();
  for (let mote = 0; mote < 40; mote += 1) {
    const x = (wobble(mote, 1) * STAGE.width + clockSeconds * (4 + wobble(mote, 2) * 8)) % STAGE.width;
    const y = 120 + wobble(mote, 3) * 520 + Math.sin(clockSeconds * 0.6 + mote) * 10;
    context.globalAlpha = 0.12 + wobble(mote, 4) * 0.18;
    context.fillStyle = '#ffe9bf';
    context.beginPath();
    context.arc(x, y, 1 + wobble(mote, 5) * 2, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

/** A ring and a label on each thing that answers a click, brighter while the mouse is over it. */
function drawHotspotHints(context, state, hud, clockSeconds) {
  context.save();
  for (const spot of ROOM_HOTSPOTS) {
    const known = state.escape.clues.some((clue) => clue.placement === spot.placement && state.cluesFound.includes(clue.id));
    const exists = state.escape.clues.some((clue) => clue.placement === spot.placement);
    if (!exists) continue;
    const cx = spot.x + spot.w / 2;
    const cy = spot.y + spot.h / 2;
    const pulse = 0.45 + 0.35 * Math.sin(clockSeconds * 2 + spot.x);
    context.globalAlpha = known ? 0.4 : pulse;
    context.strokeStyle = known ? PALETTE.good : PALETTE.brassBright;
    context.lineWidth = 2.5;
    context.setLineDash([7, 6]);
    roundedRectPath(context, spot.x, spot.y, spot.w, spot.h, 10);
    context.stroke();
    context.setLineDash([]);
    context.globalAlpha = 1;
    drawPlate(context, spot.x + spot.w - 22, spot.y - 12, 22, 22, 11, known ? PALETTE.good : PALETTE.brass, PALETTE.brassShade, 2);
    drawOutlinedText(context, known ? '✓' : '?', spot.x + spot.w - 11, spot.y - 1, '700 14px "Trebuchet MS", sans-serif', known ? '#0d3a1f' : '#2a1a06', 'center', 'rgba(255, 240, 200, 0.3)', 2);
  }
  context.restore();
}

/** Every clickable rectangle in the room, with the bottle following the water. */
export function roomHotspotRects(state) {
  const rects = ROOM_HOTSPOTS.map((spot) => ({ id: spot.id, x: spot.x, y: spot.y, w: spot.w, h: spot.h }));
  rects.push({ id: 'vault-keypad', x: KEYPAD_PANEL.x, y: KEYPAD_PANEL.y, w: KEYPAD_PANEL.width, h: KEYPAD_PANEL.height });
  rects.push({ id: 'vault-dial', x: DIAL_CIRCLE.x - DIAL_CIRCLE.radius, y: DIAL_CIRCLE.y - DIAL_CIRCLE.radius, w: DIAL_CIRCLE.radius * 2, h: DIAL_CIRCLE.radius * 2 });
  rects.push({ id: 'vault-winch', x: WINCH_PANEL.x, y: WINCH_PANEL.y, w: WINCH_PANEL.width, h: WINCH_PANEL.height });
  rects.push({ id: 'vault-hatch', x: HATCH_CIRCLE.x - HATCH_CIRCLE.radius, y: HATCH_CIRCLE.y - HATCH_CIRCLE.radius, w: HATCH_CIRCLE.radius * 2, h: HATCH_CIRCLE.radius * 2 });
  rects.push({ id: 'tool-shelf', x: 250, y: 540, w: 130, h: 150 });
  rects.push({ id: 'grate', x: 560, y: 664, w: 150, h: 34 });
  rects.push({ id: 'bottle', x: 912, y: waterlineForNotch(state.notch) - 60, w: 80, h: 80 });
  return rects;
}

/** Brass sconces, a rope coil, salt barrels, a buoy and drips: the dressing that makes the room dense. */
function drawRoomDressing(context, state, clockSeconds) {
  drawWallSconce(context, 394, 214, clockSeconds);
  drawWallSconce(context, 886, 214, clockSeconds);
  drawRopeCoil(context, 898, 596);
  drawSaltBarrels(context, 946, 632);
  drawHangingBuoy(context, 396, 132, clockSeconds);
  drawDrips(context, clockSeconds);
}

/** A wall sconce: a brass cup, a warm bulb and the light it throws. */
function drawWallSconce(context, x, y, clockSeconds) {
  context.save();
  drawLampGlow(context, x, y, 96, 0.55);
  drawPlate(context, x - 18, y - 4, 36, 16, 6, PALETTE.brassDark, PALETTE.brassShade, 2);
  context.strokeStyle = PALETTE.brass;
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(x - 12, y + 10);
  context.lineTo(x, y + 26);
  context.lineTo(x + 12, y + 10);
  context.stroke();
  const flicker = 0.8 + 0.2 * Math.sin(clockSeconds * 7 + x);
  context.fillStyle = `rgba(255, 226, 168, ${flicker})`;
  context.beginPath();
  context.ellipse(x, y + 20, 7, 11, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();
}

/** A coil of hemp rope hung on a brass peg. */
function drawRopeCoil(context, x, y) {
  context.save();
  context.strokeStyle = '#c8a05e';
  context.lineWidth = 7;
  for (let loop = 0; loop < 3; loop += 1) {
    context.beginPath();
    context.ellipse(x, y + loop * 5, 30 - loop * 3, 14, 0.12, 0, Math.PI * 2);
    context.stroke();
  }
  context.strokeStyle = 'rgba(90, 62, 28, 0.5)';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x - 30, y + 2);
  context.lineTo(x + 30, y + 6);
  context.stroke();
  drawRivet(context, x, y - 14, 4);
  context.restore();
}

/** Two salt barrels with brass hoops, standing where the water reaches first. */
function drawSaltBarrels(context, x, y) {
  context.save();
  for (const [index, offset] of [0, 44].entries()) {
    const bx = x + offset;
    const by = y + index * 6;
    const wood = verticalGradient(context, by, by + 68, '#b78245', '#6d4a22');
    drawPlate(context, bx, by, 38, 68, 10, wood, '#3f2912', 3);
    context.strokeStyle = PALETTE.brassDark;
    context.lineWidth = 4;
    for (const hoop of [12, 34, 56]) {
      context.beginPath();
      context.moveTo(bx - 2, by + hoop);
      context.lineTo(bx + 40, by + hoop);
      context.stroke();
    }
    context.fillStyle = 'rgba(246, 236, 214, 0.75)';
    context.font = '700 11px "Trebuchet MS", sans-serif';
    context.textAlign = 'center';
    context.fillText('SALT', bx + 19, by + 30);
  }
  context.restore();
}

/** A glass buoy on a rope, bobbing just enough to catch the eye. */
function drawHangingBuoy(context, x, y, clockSeconds) {
  const sway = Math.sin(clockSeconds * 1.1) * 5;
  context.save();
  context.strokeStyle = 'rgba(220, 228, 228, 0.6)';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(x, 92);
  context.lineTo(x + sway, y);
  context.stroke();
  const glass = context.createRadialGradient(x + sway - 6, y + 10, 3, x + sway, y + 18, 24);
  glass.addColorStop(0, 'rgba(200, 255, 246, 0.95)');
  glass.addColorStop(1, 'rgba(46, 150, 150, 0.9)');
  context.fillStyle = glass;
  context.beginPath();
  context.arc(x + sway, y + 18, 18, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = PALETTE.brassShade;
  context.lineWidth = 3;
  context.stroke();
  context.fillStyle = PALETTE.brassDark;
  context.fillRect(x + sway - 6, y - 2, 12, 8);
  context.restore();
}

/** Water running down the bricks from the ceiling, the room's own weather. */
function drawDrips(context, clockSeconds) {
  context.save();
  for (let drip = 0; drip < 7; drip += 1) {
    const x = 80 + wobble(drip, 2) * 1120;
    const length = 26 + wobble(drip, 5) * 60;
    const offset = (clockSeconds * 24 + drip * 37) % 220;
    context.strokeStyle = 'rgba(190, 245, 236, 0.22)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x, 96 + offset);
    context.lineTo(x, 96 + offset + length);
    context.stroke();
  }
  context.restore();
}

/** The chamber's own name, cast into a plate across the top of the door. */
function drawDoorNamePlate(context, state) {
  const { x, y, width } = DOOR_FRAME;
  context.save();
  drawBrassPlate(context, x + 46, y + 14, width - 92, 40, 8, 0);
  drawOutlinedText(context, state.chamber.name.toUpperCase(), x + width / 2, y + 34, '700 19px "Trebuchet MS", sans-serif', '#2a1a06', 'center', 'rgba(255, 240, 200, 0.5)', 3);
  context.restore();
}

/** Tide arcs and roman numerals engraved into the door face, so the brass is never blank. */
function drawDoorEngraving(context, state) {
  const { x, y, width, height } = DOOR_FRAME;
  context.save();
  context.strokeStyle = 'rgba(90, 58, 18, 0.35)';
  context.lineWidth = 2;
  for (let arc = 0; arc < 5; arc += 1) {
    context.beginPath();
    context.arc(x + width / 2, y + height + 90, 150 + arc * 26, Math.PI * 1.12, Math.PI * 1.88);
    context.stroke();
  }
  context.font = '700 22px "Trebuchet MS", sans-serif';
  context.textAlign = 'center';
  context.fillStyle = 'rgba(90, 58, 18, 0.42)';
  ['I', 'II', 'III'].forEach((numeral, index) => {
    context.fillText(numeral, x + 70 + index * 150, y + height - 60);
  });
  context.strokeStyle = 'rgba(255, 232, 180, 0.25)';
  context.lineWidth = 3;
  roundedRectPath(context, x + 34, y + 84, width - 68, height - 170, 10);
  context.stroke();
  context.restore();
}

/** The three bolts on the door's edge: each one slides out of its socket when its lock opens. */
function drawDoorBolts(context, state, clockSeconds) {
  const { x, y, height } = DOOR_FRAME;
  const locks = [LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST];
  context.save();
  locks.forEach((lockId, index) => {
    const open = state.locks[lockId].open;
    const slide = open ? 10 : 0;
    const boltY = y + 160 + index * 150;
    for (const side of [-1, 1]) {
      const boltX = side === -1 ? x - 18 - slide : x + DOOR_FRAME.width + 2 + slide;
      const plate = verticalGradient(context, boltY, boltY + 16, '#e0b063', '#7d5320');
      drawPlate(context, boltX, boltY, 18, 16, 3, plate, PALETTE.brassShade, 2);
      context.fillStyle = open ? PALETTE.good : '#7a2f24';
      context.beginPath();
      context.arc(boltX + 9, boltY + 8, 4, 0, Math.PI * 2);
      context.fill();
    }
  });
  context.restore();
}

/** The winch's chain running up the door face from the drum to the hatch. */
function drawDoorChainRun(context, clockSeconds) {
  context.save();
  context.strokeStyle = 'rgba(214, 222, 222, 0.75)';
  context.lineWidth = 5;
  for (let link = 0; link < 9; link += 1) {
    const y = 340 + link * 19;
    context.beginPath();
    context.ellipse(846 + Math.sin(clockSeconds * 0.8 + link) * 2, y, 5, 9, 0, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

/** Corks, planks and weed riding the water, so the flood is a thing rather than a colour. */
function drawFloatingDebris(context, surfaceY, clockSeconds) {
  context.save();
  for (let piece = 0; piece < 5; piece += 1) {
    const drift = (clockSeconds * (8 + piece * 3) + piece * 240) % 1400;
    const x = 1400 - drift;
    const y = surfaceY + 8 + wobble(piece, 3) * 18;
    context.fillStyle = piece % 2 === 0 ? 'rgba(196, 150, 92, 0.85)' : 'rgba(120, 96, 60, 0.8)';
    context.beginPath();
    context.ellipse(x, y, 12 + piece * 2, 4, 0.05, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}
