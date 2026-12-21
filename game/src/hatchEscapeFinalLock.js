// The final hatch, high on the back wall behind the vault door. It is the last lock and it answers
// only when all three bolts have slid, and it will not answer at all once the water is at its rim.

export const HATCH_LOST_NOTCH = 22;

export function hatchBlockedReason(state) {
  if (state.locksOpen < 3) return `The hatch wheel spins free. ${3 - state.locksOpen} bolt${state.locksOpen === 2 ? '' : 's'} still hold it.`;
  if (state.notch >= HATCH_LOST_NOTCH) return 'The water is over the hatch rim and the wheel is only a wet ring.';
  return null;
}

export function hatchObjectiveLine(state) {
  const reason = hatchBlockedReason(state);
  return reason ?? 'The hatch is free. Turn the wheel and climb.';
}

export function hatchReady(state) {
  return hatchBlockedReason(state) === null;
}
