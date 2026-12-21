// The twelve named chambers of the Tidebound Vault. Every escape is set in one of them, and the
// chamber decides the wall colour, the props on the shelves and which four mechanisms the door
// carries. The room drawn on screen is a chamber's own room, never a generic one.

/** @typedef {{ id: string, name: string, ordinal: number, wallTop: string, wallLow: string, brass: string, sea: string, motif: string, motto: string }} Chamber */

/** @type {Chamber[]} */
export const CHAMBERS = [
  {
    id: 'cistern-gallery',
    name: 'The Cistern Gallery',
    ordinal: 1,
    wallTop: '#1d5f66',
    wallLow: '#0d3a42',
    brass: '#e0a545',
    sea: '#2f8f8a',
    motif: 'ribbed cistern arches with a brass overflow lip',
    motto: 'Water keeps the count that people forget.',
  },
  {
    id: 'bellows-stair',
    name: 'The Bellows Stair',
    ordinal: 2,
    wallTop: '#256a63',
    wallLow: '#123f3d',
    brass: '#dda24a',
    sea: '#2b8c86',
    motif: 'a spiral stair cut into the sea wall with iron bellows pipes',
    motto: 'Every stair down is a stair the tide climbs.',
  },
  {
    id: 'salt-ledger-room',
    name: 'The Salt Ledger Room',
    ordinal: 3,
    wallTop: '#1f6b6e',
    wallLow: '#0e4045',
    brass: '#e6b155',
    sea: '#37938d',
    motif: 'a wall of salt stained ledgers under a brass reading lamp',
    motto: 'Salt keeps a ledger of every door that opened.',
  },
  {
    id: 'copper-boiler-hall',
    name: 'The Copper Boiler Hall',
    ordinal: 4,
    wallTop: '#2a6f60',
    wallLow: '#11453c',
    brass: '#e8a93f',
    sea: '#2f8f7d',
    motif: 'two riveted copper boilers with a brass pressure dial',
    motto: 'The boiler breathes when the sea leans in.',
  },
  {
    id: 'drowned-chapel',
    name: 'The Drowned Chapel',
    ordinal: 5,
    wallTop: '#21636b',
    wallLow: '#0c3940',
    brass: '#dfb25c',
    sea: '#328b8f',
    motif: 'a small chapel of painted sea saints and a brass alms hatch',
    motto: 'The saints here were paid in salt and silence.',
  },
  {
    id: 'pilots-snug',
    name: "The Pilot's Snug",
    ordinal: 6,
    wallTop: '#2b7068',
    wallLow: '#12463f',
    brass: '#e3ab48',
    sea: '#3a948b',
    motif: 'chart drawers, a hammock hook and a brass barometer',
    motto: 'A pilot reads the water before the sky.',
  },
  {
    id: 'rope-loft',
    name: 'The Rope Loft',
    ordinal: 7,
    wallTop: '#276a5e',
    wallLow: '#104239',
    brass: '#e5ad4d',
    sea: '#348f83',
    motif: 'coils of hemp rope and a chain hoist over a flooded grate',
    motto: 'Rope remembers the weight it held.',
  },
  {
    id: 'brine-cellar',
    name: 'The Brine Cellar',
    ordinal: 8,
    wallTop: '#1c5c62',
    wallLow: '#0b363c',
    brass: '#dd9f42',
    sea: '#2e878a',
    motif: 'stone brine vats with a brass tap and painted depth marks',
    motto: 'Brine keeps what the fresh water spoils.',
  },
  {
    id: 'lantern-vault',
    name: 'The Lantern Vault',
    ordinal: 9,
    wallTop: '#256b74',
    wallLow: '#0f404a',
    brass: '#efbd63',
    sea: '#35959b',
    motif: 'a ring of brass lanterns and a painted ceiling of tides',
    motto: 'Light low enough to show what the wall hides.',
  },
  {
    id: 'anchor-crypt',
    name: 'The Anchor Crypt',
    ordinal: 10,
    wallTop: '#20646a',
    wallLow: '#0d3a41',
    brass: '#e0a747',
    sea: '#308b8c',
    motif: 'a great rusted anchor and a brass plaque of names',
    motto: 'An anchor is a promise made to the floor.',
  },
  {
    id: 'sump-observatory',
    name: 'The Sump Observatory',
    ordinal: 11,
    wallTop: '#2d7470',
    wallLow: '#13494a',
    brass: '#eab85f',
    sea: '#3c9890',
    motif: 'a sump window of green water and a brass tide clock',
    motto: 'The sump sees the sea before the room does.',
  },
  {
    id: 'tidemasters-study',
    name: "The Tidemaster's Study",
    ordinal: 12,
    wallTop: '#2a6d66',
    wallLow: '#114440',
    brass: '#e9b256',
    sea: '#379389',
    motif: 'a desk of tide tables and a brass hatch wheel behind a curtain',
    motto: 'The tidemaster left by the hatch he built.',
  },
];

/** How many chambers the vault holds. The escape counter multiplies this with tides and orders. */
export const CHAMBER_COUNT = CHAMBERS.length;

/** The chamber at a zero based position, wrapping so a generator can never fall off the list. */
export function chamberAt(position) {
  const index = ((position % CHAMBER_COUNT) + CHAMBER_COUNT) % CHAMBER_COUNT;
  return CHAMBERS[index];
}

/** The chamber by its stable id, or the first chamber when a saved seed names an unknown one. */
export function chamberById(id) {
  return CHAMBERS.find((chamber) => chamber.id === id) ?? CHAMBERS[0];
}

/** A short label for the HUD plate, with the ordinal kept so the counter reads as a real list. */
export function chamberPlateLabel(chamber) {
  return `CHAMBER ${String(chamber.ordinal).padStart(2, '0')} OF ${CHAMBER_COUNT} · ${chamber.name.toUpperCase()}`;
}

/** The four mechanisms a chamber owns, given the full mechanism list, in a stable order. */
export function mechanismsOfChamber(chamberId, mechanisms) {
  return mechanisms.filter((mechanism) => mechanism.chamberId === chamberId);
}
