// The chain hoist over the flooded grate. The winch wants the brass chain hook in hand and a set
// number of honest pulls, and the number is stamped on the chain plaque in plain sight.

/** The most pulls the winch will take before the chain slips back. */
export const HOIST_MAX_PULLS = 4;

/** True when the inventory holds the brass chain hook. */
export function holdsChainHook(inventory) {
  return inventory.some((tool) => tool.kind === 'chain-hook');
}

/** Pull the winch once. A missing hook or a pull too many slips the chain back to nothing. */
export function pullHoistChain(state, neededPulls) {
  if (!holdsChainHook(state.inventory)) {
    return { ok: false, pulls: state.hoistPulls, needed: neededPulls, message: 'The chain runs through your hands. A brass hook would catch it.' };
  }
  state.hoistPulls += 1;
  if (state.hoistPulls > neededPulls) {
    state.hoistPulls = 0;
    return { ok: false, pulls: 0, needed: neededPulls, message: 'The chain slips back. The plaque warned against another pull.' };
  }
  return {
    ok: true,
    pulls: state.hoistPulls,
    needed: neededPulls,
    complete: state.hoistPulls === neededPulls,
    message:
      state.hoistPulls === neededPulls
        ? 'The winch takes the last pull and the third bolt lifts out.'
        : `The chain takes the strain. Pull ${state.hoistPulls} of ${neededPulls}.`,
  };
}

/** How far the chain has come up, from 0 to 1, for the renderer. */
export function hoistProgress(state, neededPulls) {
  return Math.min(1, state.hoistPulls / neededPulls);
}

/** The chain's own line for the HUD, such as "chain 2 of 3 pulls". */
export function hoistCaption(state, neededPulls) {
  return `chain ${state.hoistPulls} of ${neededPulls} pulls`;
}
