// The vault's palette and the small drawing helpers every scene shares. Bright warm brass against
// cold teal water, with the sea outside the portholes doing the same colours a shade deeper.

/** The room is drawn in this logical frame and scaled to the window. */
export const STAGE = { width: 1280, height: 800 };

/** The palette, named for what it is used for rather than for its hue. */
export const PALETTE = {
  ink: '#08272c',
  inkSoft: '#0d3a41',
  tealDeep: '#0b3b43',
  tealWall: '#175f66',
  tealWallLow: '#0f4a52',
  tealLight: '#2f9a97',
  seaGreen: '#3fb0a2',
  seaFoam: '#8fe0d4',
  waterTop: 'rgba(88, 208, 196, 0.55)',
  waterBody: 'rgba(26, 122, 128, 0.72)',
  waterDeep: 'rgba(9, 62, 72, 0.9)',
  brass: '#e8b154',
  brassBright: '#ffd27a',
  brassDark: '#a4702a',
  brassShade: '#7d5320',
  copper: '#c97a4a',
  cream: '#f6ecd6',
  paper: '#e9dcc0',
  chalk: '#dff3ee',
  ember: '#f08a3c',
  lamp: '#ffd9a0',
  good: '#7ce0a3',
  warn: '#ffc857',
  bad: '#ff7a6b',
  violet: '#b98cff',
  violetGlow: 'rgba(150, 110, 255, 0.55)',
  shadow: 'rgba(4, 24, 28, 0.55)',
  panel: 'rgba(7, 40, 46, 0.86)',
  panelEdge: '#c99a4c',
};

/** The type the game draws with. Only fonts a desktop Chrome already has are named. */
export const TYPE = {
  display: '700 30px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  plate: '700 26px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  label: '600 20px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  body: '500 18px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  small: '500 16px "Trebuchet MS", "Segoe UI", system-ui, sans-serif',
  mono: '600 22px "Consolas", "DejaVu Sans Mono", monospace',
  monoSmall: '600 18px "Consolas", "DejaVu Sans Mono", monospace',
};

/** A rounded rectangle path, used by nearly every plate in the game. */
export function roundedRectPath(context, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

/** Fill and stroke a rounded rectangle in one call. */
export function drawPlate(context, x, y, width, height, radius, fill, stroke, lineWidth = 2) {
  roundedRectPath(context, x, y, width, height, radius);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = lineWidth;
    context.stroke();
  }
}

/** A vertical gradient between two colours over a band. */
export function verticalGradient(context, yTop, yBottom, colourTop, colourBottom) {
  const gradient = context.createLinearGradient(0, yTop, 0, yBottom);
  gradient.addColorStop(0, colourTop);
  gradient.addColorStop(1, colourBottom);
  return gradient;
}

/** A warm radial lamp glow, the main source of the room's brightness. */
export function drawLampGlow(context, x, y, radius, strength = 0.55, colour = '255, 214, 150') {
  const gradient = context.createRadialGradient(x, y, radius * 0.05, x, y, radius);
  gradient.addColorStop(0, `rgba(${colour}, ${strength})`);
  gradient.addColorStop(0.55, `rgba(${colour}, ${strength * 0.28})`);
  gradient.addColorStop(1, 'rgba(255, 214, 150, 0)');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

/** Brass plate with a bevelled edge, the shape every HUD plate uses. */
export function drawBrassPlate(context, x, y, width, height, radius = 10, glow = 0) {
  const bevel = verticalGradient(context, y, y + height, PALETTE.brassBright, PALETTE.brassDark);
  drawPlate(context, x, y, width, height, radius, bevel, PALETTE.brassShade, 3);
  context.strokeStyle = 'rgba(255, 240, 200, 0.55)';
  context.lineWidth = 1.5;
  roundedRectPath(context, x + 3, y + 3, width - 6, height - 6, Math.max(2, radius - 3));
  context.stroke();
  if (glow > 0) {
    context.save();
    context.globalAlpha = glow;
    context.shadowColor = PALETTE.brassBright;
    context.shadowBlur = 26;
    roundedRectPath(context, x, y, width, height, radius);
    context.strokeStyle = PALETTE.brassBright;
    context.lineWidth = 4;
    context.stroke();
    context.restore();
  }
}

/** Text with a dark outline, so a label stays readable over brick, brass or water. */
export function drawOutlinedText(context, text, x, y, font, fill, align = 'left', outline = 'rgba(4, 24, 28, 0.85)', thickness = 4) {
  context.font = font;
  context.textAlign = align;
  context.textBaseline = 'middle';
  context.lineJoin = 'round';
  context.lineWidth = thickness;
  context.strokeStyle = outline;
  context.strokeText(text, x, y);
  context.fillStyle = fill;
  context.fillText(text, x, y);
}

/** A short horizontal rule with a diamond at each end, for plate headings. */
export function drawRule(context, x, y, width, colour = PALETTE.brass) {
  context.strokeStyle = colour;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x + width, y);
  context.stroke();
  for (const cx of [x, x + width]) {
    context.beginPath();
    context.moveTo(cx, y - 5);
    context.lineTo(cx + 5, y);
    context.lineTo(cx, y + 5);
    context.lineTo(cx - 5, y);
    context.closePath();
    context.fillStyle = colour;
    context.fill();
  }
}

/** A rivet, the room's favourite small detail. */
export function drawRivet(context, x, y, radius = 4, shade = PALETTE.brassShade) {
  const gradient = context.createRadialGradient(x - radius * 0.35, y - radius * 0.35, radius * 0.2, x, y, radius);
  gradient.addColorStop(0, PALETTE.brassBright);
  gradient.addColorStop(1, shade);
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
}

/** A row of rivets along a line, so a plate reads as riveted metal. */
export function drawRivetRow(context, x, y, count, step, radius = 4) {
  for (let index = 0; index < count; index += 1) drawRivet(context, x + index * step, y, radius);
}

/** Clip a drawing to a rounded rectangle, run the callback, then restore. */
export function clippedTo(context, x, y, width, height, radius, draw) {
  context.save();
  roundedRectPath(context, x, y, width, height, radius);
  context.clip();
  draw(context);
  context.restore();
}

/** A deterministic wobble for small decoration, so the room never looks machine perfect. */
export function wobble(seed, index) {
  const value = Math.sin(seed * 12.9898 + index * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

/** Shorten a string until it fits a pixel width, with an ellipsis when it had to be cut. */
export function fitText(context, text, font, maxWidth) {
  context.font = font;
  if (context.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && context.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

/** Draw text that is guaranteed to fit its plate, with the same outline as drawOutlinedText. */
export function drawFittedText(context, text, x, y, font, fill, align, maxWidth, outline = 'rgba(4, 24, 28, 0.85)', thickness = 4) {
  drawOutlinedText(context, fitText(context, text, font, maxWidth), x, y, font, fill, align, outline, thickness);
}
