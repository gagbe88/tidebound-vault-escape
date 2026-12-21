// The final hatch, high on the back wall behind the vault door. It is the last lock and it answers
// only when all three bolts have slid, and it will not answer at all once the water is at its rim.

/** The tide notch at which the hatch is already lost to the water. */
export const HATCH_LOST_NOTCH = 22;

/** Why the hatch will not open, or null when it will. */
export function hatchBlockedReason(state) {
  if (state.locksOpen < 3) return `The hatch wheel spins free. ${3 - state.locksOpen} bolt${state.locksOpen === 2 ? '' : 's'} still hold it.`;
  if (state.notch >= HATCH_LOST_NOTCH) return 'The water is over the hatch rim and the wheel is only a wet ring.';
  return null;
}

/** The hatch's own label for the objective line. */
export function hatchObjectiveLine(state) {
  const reason = hatchBlockedReason(state);
  return reason ?? 'The hatch is free. Turn the wheel and climb.';
}

/** Whether the hatch will answer this moment. */
export function hatchReady(state) {
  return hatchBlockedReason(state) === null;
}
