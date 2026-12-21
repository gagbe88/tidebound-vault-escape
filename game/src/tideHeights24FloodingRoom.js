// The twenty four tide heights the vault can stand at. The tide is a real notch count: every lock
// opened pushes it up one notch, a wrong attempt pushes it up two, and the waterline drawn on the
// room floor comes straight from this table, so the clue heights and the water can be compared.

/**
 * @typedef {{ notch: number, waterlineY: number, label: string, note: string, floods: string }} TideHeight
 */

/** The room is drawn in a 1280 by 800 frame; the floor plank sits at y 700. */
export const FLOOR_LINE_Y = 700;

/** The waterline of each notch, top of the table being the dry floor and the last being the hatch. */
/** @type {TideHeight[]} */
export const TIDE_HEIGHTS = [
  { notch: 1, waterlineY: 700, label: 'Notch 1 · dry stone', note: 'The grate ticks and nothing more.', floods: 'nothing yet' },
  { notch: 2, waterlineY: 682, label: 'Notch 2 · a film of water', note: 'A skin of water crosses the floor planks.', floods: 'the floor crate rim' },
  { notch: 3, waterlineY: 664, label: 'Notch 3 · ankle deep', note: 'The lowest crate begins to lift.', floods: 'the floor crate' },
  { notch: 4, waterlineY: 646, label: 'Notch 4 · the crate floats', note: 'A crate turns and shows its painted lid.', floods: 'the painted lid' },
  { notch: 5, waterlineY: 628, label: 'Notch 5 · cold shins', note: 'The water finds the drain and loses.', floods: 'the drain mouth' },
  { notch: 6, waterlineY: 610, label: 'Notch 6 · the grate drowns', note: 'The flooded grate goes under and hums.', floods: 'the flooded grate' },
  { notch: 7, waterlineY: 592, label: 'Notch 7 · knee deep', note: 'A bottle knocks against the door frame.', floods: 'the low shelf lip' },
  { notch: 8, waterlineY: 574, label: 'Notch 8 · the low shelf', note: 'The lowest tool shelf drinks the water.', floods: 'the low tool shelf' },
  { notch: 9, waterlineY: 556, label: 'Notch 9 · waist deep', note: 'The salt line on the wall is level now.', floods: 'the salt line' },
  { notch: 10, waterlineY: 538, label: 'Notch 10 · the desk foot', note: 'The desk footstool drifts free.', floods: 'the desk footstool' },
  { notch: 11, waterlineY: 520, label: 'Notch 11 · the chart drawer', note: 'The chart drawer takes water and swells shut.', floods: 'the chart drawer' },
  { notch: 12, waterlineY: 502, label: 'Notch 12 · half the room', note: 'The keypad sits just above the water.', floods: 'the lower keypad row' },
  { notch: 13, waterlineY: 484, label: 'Notch 13 · chest deep', note: 'A floating clue bottle drifts in from the grate.', floods: 'the low paintings' },
  { notch: 14, waterlineY: 466, label: 'Notch 14 · the dial skirt', note: 'The dial turns heavy with spray.', floods: 'the dial skirt' },
  { notch: 15, waterlineY: 448, label: 'Notch 15 · shoulder deep', note: 'The brass rail goes under with a sigh.', floods: 'the brass rail' },
  { notch: 16, waterlineY: 430, label: 'Notch 16 · the middle shelf', note: 'Middle shelf tools are a dive now.', floods: 'the middle tool shelf' },
  { notch: 17, waterlineY: 412, label: 'Notch 17 · the sea painting', note: 'The sea painting is half a sea again.', floods: 'the sea painting' },
  { notch: 18, waterlineY: 394, label: 'Notch 18 · chin deep', note: 'The room echoes like a bottle.', floods: 'the ledger shelf' },
  { notch: 19, waterlineY: 376, label: 'Notch 19 · the high shelf', note: 'The high shelf is the last dry wood.', floods: 'the high tool shelf' },
  { notch: 20, waterlineY: 358, label: 'Notch 20 · the hatch step', note: 'The hatch step goes under and the hatch is next.', floods: 'the hatch step' },
  { notch: 21, waterlineY: 340, label: 'Notch 21 · the hatch lip', note: 'Water licks the hatch lip.', floods: 'the hatch lip' },
  { notch: 22, waterlineY: 322, label: 'Notch 22 · the hatch wheel', note: 'The hatch wheel is a wet ring.', floods: 'the hatch wheel' },
  { notch: 23, waterlineY: 304, label: 'Notch 23 · the ceiling lamp', note: 'The lamp hisses and the room goes green.', floods: 'the ceiling lamp' },
  { notch: 24, waterlineY: 286, label: 'Notch 24 · the vault is full', note: 'The vault is full and the hatch is lost.', floods: 'the hatch' },
];

/** How many notches the room can take before it is full. */
export const NOTCH_COUNT = TIDE_HEIGHTS.length;

/** The final notch: reaching it ends the escape as a drowning. */
export const FULL_NOTCH = NOTCH_COUNT;

/** The table row for a notch, clamped so a surge past the top reports the full room. */
export function tideHeightAt(notch) {
  const index = Math.min(NOTCH_COUNT, Math.max(1, Math.round(notch))) - 1;
  return TIDE_HEIGHTS[index];
}

/** The waterline in room pixels for a notch. */
export function waterlineForNotch(notch) {
  return tideHeightAt(notch).waterlineY;
}

/** True when a surface drawn at `surfaceY` is under water at this notch. */
export function isSurfaceFlooded(notch, surfaceY) {
  return surfaceY > waterlineForNotch(notch);
}

/** How full the room reads, from 0 to 1, for the gauge needle. */
export function tideFillFraction(notch) {
  const first = TIDE_HEIGHTS[0].waterlineY;
  const last = TIDE_HEIGHTS[NOTCH_COUNT - 1].waterlineY;
  return (first - waterlineForNotch(notch)) / (first - last);
}

/** A gauge caption such as "7 of 24 · knee deep". */
export function tideGaugeCaption(notch) {
  const height = tideHeightAt(notch);
  return `${height.notch} of ${NOTCH_COUNT} · ${height.label.split('· ')[1]}`;
}

/** The clue bottle that drifts in at a notch, or null when this notch brings none. */
export function floatingBottleArrival(notch) {
  if (notch < 3 || notch > 22) return null;
  return { notch, clueSlot: (notch * 7 + 3) % 144 };
}
