// The seeded escape generator. Twelve chambers, twenty four tide heights and twelve lock orders
// multiply into three thousand four hundred and fifty six distinct escapes, and every one of them
// is rebuilt from its number alone: same number, same chamber, same tide, same answers.

import { CHAMBERS, chamberAt } from './chambers12TideboundVault.js';
import { TIDE_HEIGHTS, tideHeightAt } from './tideHeights24FloodingRoom.js';
import { LOCK_ORDERS, lockOrderAt } from './lockOrders12RotatingSequence.js';
import { mechanismsForChamber } from './mechanisms48PuzzleParts.js';
import { cluesForChamber } from './clues144InPlainSight.js';
import { toolsForChamber } from './inventory36Tools.js';
import { DIFFICULTY_TIDES } from './tideGaugeAndEndings9.js';

/** The three axes of an escape, and the product the counter shows. */
export const ESCAPE_AXES = { chambers: 12, tides: 24, orders: 12 };

/** 12 x 24 x 12 = 3456 distinct escapes. */
export const TOTAL_ESCAPES = ESCAPE_AXES.chambers * ESCAPE_AXES.tides * ESCAPE_AXES.orders;

/** How many escapes each chamber holds: 24 tides times 12 orders. */
export const ESCAPES_PER_CHAMBER = ESCAPE_AXES.tides * ESCAPE_AXES.orders;

/** A small seeded random, the same on every machine, so a seed always rebuilds its escape. */
export function createSeededRandom(seed) {
  let state = (seed * 2654435761 + 1013904223) >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** One pick from a list, by a random function. */
export function pickFrom(list, random) {
  return list[Math.floor(random() * list.length) % list.length];
}

/** The chamber position of an escape number, from 0. */
export function chamberPositionOf(escapeNumber) {
  return Math.floor((escapeNumber - 1) / ESCAPES_PER_CHAMBER) % ESCAPE_AXES.chambers;
}

/** The tide position of an escape number, from 0. */
export function tidePositionOf(escapeNumber) {
  return Math.floor((escapeNumber - 1) / ESCAPE_AXES.orders) % ESCAPE_AXES.tides;
}

/** The lock order position of an escape number, from 0. */
export function orderPositionOf(escapeNumber) {
  return (escapeNumber - 1) % ESCAPE_AXES.orders;
}

/** The escape number for a chamber, a tide notch and a lock order, all one based. */
export function escapeNumberFor(chamberOrdinal, tideNotch, orderOrdinal) {
  return (
    ((chamberOrdinal - 1) * ESCAPES_PER_CHAMBER) +
    ((tideNotch - 1) * ESCAPE_AXES.orders) +
    ((orderOrdinal - 1) % ESCAPE_AXES.orders) +
    1
  );
}

/** The next escape number, wrapping after the last. */
export function nextEscapeNumber(escapeNumber) {
  return (escapeNumber % TOTAL_ESCAPES) + 1;
}

/** The difficulty an escape lands on, cycling through the three tides. */
export function difficultyForEscape(escapeNumber) {
  return DIFFICULTY_TIDES[(escapeNumber - 1) % DIFFICULTY_TIDES.length];
}

/** The clue cards a given escape really contains: the four teaching cards plus two decoys. */
export function cluesForEscape(chamberId, escapeNumber) {
  const chamberCards = cluesForChamber(chamberId);
  const essential = chamberCards.filter((clue) => clue.essential);
  const scenery = chamberCards.filter((clue) => !clue.essential);
  const random = createSeededRandom(escapeNumber * 31 + 7);
  const decoys = [];
  const pool = [...scenery];
  while (decoys.length < 2 && pool.length > 0) {
    const picked = pickFrom(pool, random);
    decoys.push(picked);
    pool.splice(pool.indexOf(picked), 1);
  }
  return [...essential, ...decoys];
}

/** Everything an escape number decides, rebuilt from the number alone. */
export function generateEscape(escapeNumber) {
  const number = Math.min(TOTAL_ESCAPES, Math.max(1, Math.round(escapeNumber)));
  const chamberPosition = chamberPositionOf(number);
  const tidePosition = tidePositionOf(number);
  const orderPosition = orderPositionOf(number);
  const chamber = chamberAt(chamberPosition);
  const tideRow = tideHeightAt(tidePosition + 1);
  const lockOrder = lockOrderAt(orderPosition);
  const difficulty = difficultyForEscape(number);
  const mechanisms = mechanismsForChamber(chamber.id);
  const clues = cluesForEscape(chamber.id, number);
  const tools = toolsForChamber(chamber.id);
  const random = createSeededRandom(number * 7919 + 13);
  const startNotch = Math.min(10, 1 + (tidePosition % 10));
  return {
    number,
    chamber,
    chamberPosition,
    tideRow,
    tidePosition,
    lockOrder,
    orderPosition,
    difficulty,
    mechanisms,
    clues,
    tools,
    startNotch,
    expectedPeakNotch: tideRow.notch,
    tellSurface: lockOrder.tellSurface,
    decoyOrder: [pickFrom(['crate lid', 'bottle', 'tide table', 'desk blotter'], random), pickFrom(['pipe etching', 'anchor plaque'], random)],
    seedLabel: `SEED ${chamber.ordinal} · ${tideRow.notch} · ${lockOrder.order.length}`,
    seedPlate: `ESCAPE ${number.toLocaleString('en-US')} OF ${TOTAL_ESCAPES.toLocaleString('en-US')}`,
    formula: `${ESCAPE_AXES.chambers} chambers × ${ESCAPE_AXES.tides} tides × ${ESCAPE_AXES.orders} lock orders = ${TOTAL_ESCAPES.toLocaleString('en-US')} escapes`,
  };
}

/** A short line for the map card, such as "Cistern Gallery · notch 7 · Cipher Before Tumblers". */
export function escapeCardLine(escape) {
  return `${escape.chamber.name} · tide notch ${escape.tideRow.notch} · ${escape.lockOrder.name}`;
}

/** The twelve chamber rows for the map screen, each with how many escapes it holds. */
export function chamberRosterWithEscapeCounts() {
  return CHAMBERS.map((chamber) => ({
    chamber,
    escapes: ESCAPES_PER_CHAMBER,
    firstEscapeNumber: escapeNumberFor(chamber.ordinal, 1, 1),
    lastEscapeNumber: escapeNumberFor(chamber.ordinal, TIDE_HEIGHTS.length, LOCK_ORDERS.length),
  }));
}
