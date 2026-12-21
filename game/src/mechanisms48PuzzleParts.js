// The forty eight puzzle mechanisms, four for each of the twelve chambers: a cipher box that hides
// a four digit code behind a brass keypad, a tumbler ring that wants three numbers, a chain winch
// that wants the hook and three honest pulls, and a salt scrawl that only a UV torch will read.
// Every mechanism carries its own answer, its own hint and the clue card that teaches it.

import { CHAMBERS } from './chambers12TideboundVault.js';
import { LOCK_KEYPAD, LOCK_DIAL, LOCK_HOIST } from './lockOrders12RotatingSequence.js';

export const MECHANISM_BLUEPRINTS = [
  {
    role: 'keypad',
    lockId: LOCK_KEYPAD,
    title: 'Cipher Box',
    part: 'keypad-code',
    verb: 'punch the four digit cipher',
    hint: 'The painted wave gives the first two digits, the UV scrawl the last two.',
  },
  {
    role: 'dial',
    lockId: LOCK_DIAL,
    title: 'Tumbler Ring',
    part: 'dial-combo',
    verb: 'turn the ring to three numbers',
    hint: 'The salt ledger lists three numbers in the order the ring wants them.',
  },
  {
    role: 'hoist',
    lockId: LOCK_HOIST,
    title: 'Chain Winch',
    part: 'hoist-pulls',
    verb: 'hook the chain and pull the winch',
    hint: 'The winch wants the brass chain hook and the pull count on the chain plaque.',
  },
  {
    role: 'scrawl',
    lockId: LOCK_KEYPAD,
    title: 'Salt Scrawl',
    part: 'keypad-suffix',
    verb: 'read the wall with the UV torch',
    hint: 'A UV torch turns the salt bloom into the last two digits of the cipher.',
  },
];

function mechanismNumber(ordinal, salt, modulus) {
  const mixed = (ordinal * 2654435761 + salt * 40503) >>> 0;
  return mixed % modulus;
}

export function keypadCodeFor(ordinal) {
  return [
    mechanismNumber(ordinal, 11, 10),
    mechanismNumber(ordinal, 23, 10),
    mechanismNumber(ordinal, 37, 10),
    mechanismNumber(ordinal, 53, 10),
  ];
}

export function dialComboFor(ordinal) {
  return [
    mechanismNumber(ordinal, 71, 20) + 1,
    mechanismNumber(ordinal, 89, 20) + 1,
    mechanismNumber(ordinal, 101, 20) + 1,
  ];
}

export function hoistPullsFor(ordinal) {
  return 2 + mechanismNumber(ordinal, 131, 3);
}

function buildMechanisms() {
  const built = [];
  for (const chamber of CHAMBERS) {
    for (const blueprint of MECHANISM_BLUEPRINTS) {
      const ordinal = chamber.ordinal;
      const id = `${chamber.id}-${blueprint.role}`;
      const answer =
        blueprint.role === 'keypad'
          ? keypadCodeFor(ordinal)
          : blueprint.role === 'dial'
            ? dialComboFor(ordinal)
            : blueprint.role === 'hoist'
              ? hoistPullsFor(ordinal)
              : keypadCodeFor(ordinal).slice(2);
      built.push({
        id,
        name: `${chamber.name.replace(/^The /, '')} ${blueprint.title}`,
        chamberId: chamber.id,
        chamberOrdinal: ordinal,
        role: blueprint.role,
        lockId: blueprint.lockId,
        part: blueprint.part,
        answer,
        answerText:
          blueprint.role === 'hoist'
            ? `${answer} pulls`
            : Array.isArray(answer)
              ? answer.join(' ')
              : String(answer),
        verb: blueprint.verb,
        hint: blueprint.hint,
        clueId: `${chamber.id}-clue-${blueprint.role}`,
        toolId: `${chamber.id}-${blueprint.role === 'scrawl' ? 'uv' : blueprint.role === 'hoist' ? 'hook' : 'flavour'}`,
        solvedLine:
          blueprint.role === 'keypad'
            ? 'The cipher box clicks open and the first bolt slides.'
            : blueprint.role === 'dial'
              ? 'The tumblers drop one after another and the second bolt slides.'
              : blueprint.role === 'hoist'
                ? 'The chain takes the strain and the third bolt lifts out of its socket.'
                : 'The scrawl glows green and the cipher box is half solved.',
      });
    }
  }
  return built;
}

export const MECHANISMS = buildMechanisms();

export const MECHANISM_COUNT = MECHANISMS.length;

export function mechanismsForChamber(chamberId) {
  return MECHANISMS.filter((mechanism) => mechanism.chamberId === chamberId);
}

export function mechanismById(id) {
  return MECHANISMS.find((mechanism) => mechanism.id === id) ?? null;
}

export function mechanismForLock(chamberId, lockId) {
  return (
    MECHANISMS.find((mechanism) => mechanism.chamberId === chamberId && mechanism.lockId === lockId && mechanism.role !== 'scrawl') ??
    null
  );
}

export function scrawlForChamber(chamberId) {
  return MECHANISMS.find((mechanism) => mechanism.chamberId === chamberId && mechanism.role === 'scrawl') ?? null;
}

export function mechanismSummary(mechanism) {
  return `${mechanism.role} · ${mechanism.answerText}`;
}
