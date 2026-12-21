// The twelve lock orders. The door carries three locks and the tide punishes a wrong order, so the
// order is part of the puzzle: each order names which lock the room wants first, and a tell painted
// somewhere in the room lets a careful player work it out instead of trying every lock.

/** The three lock ids on the vault door, used everywhere in the game. */
export const LOCK_KEYPAD = 'brass-keypad';
export const LOCK_DIAL = 'tumbler-dial';
export const LOCK_HOIST = 'chain-hoist';

/** The readable name of each lock. */
export const LOCK_NAMES = {
  [LOCK_KEYPAD]: 'Brass Keypad',
  [LOCK_DIAL]: 'Tumbler Dial',
  [LOCK_HOIST]: 'Chain Hoist',
};

/**
 * @typedef {{ id: string, name: string, order: string[], surgeOnWrong: number, tell: string, tellSurface: string, motto: string }} LockOrder
 */

/** @type {LockOrder[]} */
export const LOCK_ORDERS = [
  {
    id: 'cipher-before-tumblers',
    name: 'Cipher Before Tumblers',
    order: [LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST],
    surgeOnWrong: 2,
    tell: 'The sea painting shows a hand on a keypad, then a hand on a wheel.',
    tellSurface: 'sea painting',
    motto: 'Read the number before you turn the ring.',
  },
  {
    id: 'tumblers-before-cipher',
    name: 'Tumblers Before Cipher',
    order: [LOCK_DIAL, LOCK_KEYPAD, LOCK_HOIST],
    surgeOnWrong: 2,
    tell: 'A chalk ring on the wall is drawn above four punched dots.',
    tellSurface: 'chalk ring',
    motto: 'The ring is older than the numbers.',
  },
  {
    id: 'hoist-first-water-last',
    name: 'Hoist First, Water Last',
    order: [LOCK_HOIST, LOCK_KEYPAD, LOCK_DIAL],
    surgeOnWrong: 2,
    tell: 'The hoist chain is painted with a brass hook above a keyhole.',
    tellSurface: 'chain plaque',
    motto: 'Lift the grate before the water learns the room.',
  },
  {
    id: 'ledger-order',
    name: 'The Ledger Order',
    order: [LOCK_KEYPAD, LOCK_HOIST, LOCK_DIAL],
    surgeOnWrong: 3,
    tell: 'The salt ledger lists keypad, hoist, dial in three inked lines.',
    tellSurface: 'salt ledger',
    motto: 'The ledger was written by someone who got out.',
  },
  {
    id: 'pilots-order',
    name: "The Pilot's Order",
    order: [LOCK_DIAL, LOCK_HOIST, LOCK_KEYPAD],
    surgeOnWrong: 2,
    tell: 'The barometer face is ringed, then chained, then dotted.',
    tellSurface: 'barometer face',
    motto: 'A pilot trims the sail, then the rope, then reads the number.',
  },
  {
    id: 'chapel-order',
    name: 'The Chapel Order',
    order: [LOCK_HOIST, LOCK_DIAL, LOCK_KEYPAD],
    surgeOnWrong: 3,
    tell: 'Three sea saints are carved hoist, ring, dots on the chapel rail.',
    tellSurface: 'chapel rail',
    motto: 'The saints were lifted, turned and counted.',
  },
  {
    id: 'rope-before-cipher',
    name: 'Rope Before Cipher',
    order: [LOCK_HOIST, LOCK_KEYPAD, LOCK_DIAL],
    surgeOnWrong: 3,
    tell: 'A rope coil hides a brass plate: hook, four dots, ring.',
    tellSurface: 'rope coil',
    motto: 'Rope first, because the water comes from below.',
  },
  {
    id: 'salt-before-rope',
    name: 'Salt Before Rope',
    order: [LOCK_DIAL, LOCK_KEYPAD, LOCK_HOIST],
    surgeOnWrong: 2,
    tell: 'The brine tap drips in three marks: ring, dots, hook.',
    tellSurface: 'brine tap',
    motto: 'Salt water finds the ring before the rope.',
  },
  {
    id: 'lantern-order',
    name: 'The Lantern Order',
    order: [LOCK_KEYPAD, LOCK_HOIST, LOCK_DIAL],
    surgeOnWrong: 2,
    tell: 'Three lanterns are hung low, middle, high: dots, hook, ring.',
    tellSurface: 'lantern ring',
    motto: 'Light the number, then the chain, then the wheel.',
  },
  {
    id: 'anchor-order',
    name: 'The Anchor Order',
    order: [LOCK_DIAL, LOCK_HOIST, LOCK_KEYPAD],
    surgeOnWrong: 3,
    tell: 'The anchor plaque reads ring, hook, dots down its fluke.',
    tellSurface: 'anchor plaque',
    motto: 'The anchor turned, lifted, then spoke.',
  },
  {
    id: 'sump-order',
    name: 'The Sump Order',
    order: [LOCK_HOIST, LOCK_DIAL, LOCK_KEYPAD],
    surgeOnWrong: 2,
    tell: 'The sump window is etched hook, ring, dots in green glass.',
    tellSurface: 'sump window',
    motto: 'The sump empties before the clock is read.',
  },
  {
    id: 'tidemaster-order',
    name: 'The Tidemaster Order',
    order: [LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST],
    surgeOnWrong: 3,
    tell: 'The tide table marks the keypad row, the dial row, the hoist row.',
    tellSurface: 'tide table',
    motto: 'The tidemaster numbered the water, then the wheel, then the chain.',
  },
];

/** How many lock orders the vault teaches. */
export const LOCK_ORDER_COUNT = LOCK_ORDERS.length;

/** The order at a zero based position, wrapping. */
export function lockOrderAt(position) {
  const index = ((position % LOCK_ORDER_COUNT) + LOCK_ORDER_COUNT) % LOCK_ORDER_COUNT;
  return LOCK_ORDERS[index];
}

/** The position of a lock in this order, or -1 when it is not one of the three. */
export function positionInOrder(lockOrder, lockId) {
  return lockOrder.order.indexOf(lockId);
}

/** True when `lockId` is the lock this order wants next, given how many are already open. */
export function isNextLockInOrder(lockOrder, lockId, openedCount) {
  return lockOrder.order[openedCount] === lockId;
}

/** A phrase for the objective line, such as "1st of 3 · Brass Keypad". */
export function ordinalLockLabel(lockOrder, openedCount) {
  const suffixes = ['1st', '2nd', '3rd'];
  const lockId = lockOrder.order[Math.min(openedCount, lockOrder.order.length - 1)];
  return `${suffixes[Math.min(openedCount, 2)]} of 3 · ${LOCK_NAMES[lockId]}`;
}

/** Every lock id the door carries, in the order they sit on the door left to right. */
export const DOOR_LOCK_LAYOUT = [LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST];
