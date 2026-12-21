// The tide gauge rules, the three difficulty tides and the nine endings. The gauge is one notch of
// water per lock opened, two for a lock opened out of order, and the room is full at notch 24. The
// endings are decided from the state the escape really reached, never chosen by the player.

/** The three difficulty tides, each a different starting notch and a different patience. */
export const DIFFICULTY_TIDES = [
  {
    id: 'slack-water',
    name: 'Slack Water',
    startNotch: 2,
    surgeOnWrong: 2,
    timerSeconds: 900,
    hintCost: 120,
    scoreStart: 1200,
    note: 'The room starts almost dry and the clock is generous.',
  },
  {
    id: 'spring-tide',
    name: 'Spring Tide',
    startNotch: 6,
    surgeOnWrong: 2,
    timerSeconds: 720,
    hintCost: 160,
    scoreStart: 1000,
    note: 'The water is already at the low shelf and the clock is tighter.',
  },
  {
    id: 'maelstrom',
    name: 'Maelstrom',
    startNotch: 10,
    surgeOnWrong: 3,
    timerSeconds: 540,
    hintCost: 220,
    scoreStart: 800,
    note: 'The room starts waist deep and every mistake is expensive.',
  },
];

/** How many difficulty tides the vault offers. */
export const DIFFICULTY_COUNT = DIFFICULTY_TIDES.length;

/** The nine endings: four ways out and five ways to stay. */
export const ENDINGS = [
  {
    id: 'sunrise-through-the-hatch',
    name: 'Sunrise Through The Hatch',
    kind: 'escape',
    line: 'The hatch swings and cold morning air pours into the vault.',
    epilogue: 'You climb out with the tide at your heels and the door closing behind you.',
  },
  {
    id: 'the-silent-ebb',
    name: 'The Silent Ebb',
    kind: 'escape',
    line: 'The last bolt lifts and the water goes quiet, as if it had been waiting for that.',
    epilogue: 'You solved the room without a single hint. The vault keeps its own counsel.',
  },
  {
    id: 'the-tidemasters-heir',
    name: "The Tidemaster's Heir",
    kind: 'escape',
    line: 'Every clue read, every lock in order, and the hatch opens before the water can argue.',
    epilogue: 'The tide table on the wall has a blank line at the bottom. It has your name on it now.',
  },
  {
    id: 'salt-and-luck',
    name: 'Salt and Luck',
    kind: 'escape',
    line: 'The hatch opens with the water at your chest and the room roaring behind you.',
    epilogue: 'You got out. The ledger will record it as luck, and the ledger is only half wrong.',
  },
  {
    id: 'the-room-fills',
    name: 'The Room Fills',
    kind: 'drowned',
    line: 'The water reaches the lamp and the vault goes green and then dark.',
    epilogue: 'The room was patient. You were not quick enough with the locks.',
  },
  {
    id: 'the-wrong-order-flood',
    name: 'The Wrong Order Flood',
    kind: 'drowned',
    line: 'Two locks opened against the order and the sea took its payment in one long surge.',
    epilogue: 'The tell was painted in plain sight. The water did not care that you missed it.',
  },
  {
    id: 'the-hatch-sealed',
    name: 'The Hatch Sealed',
    kind: 'drowned',
    line: 'The hatch wheel turns but the bolts hold, and the water climbs over the rim.',
    epilogue: 'Three bolts have to slide before the wheel will answer. Two were never enough.',
  },
  {
    id: 'the-drowned-ledger',
    name: 'The Drowned Ledger',
    kind: 'drowned',
    line: 'The clock runs out while the room is still half read.',
    epilogue: 'The tide table had one more line and you never turned the page.',
  },
  {
    id: 'salt-sleep',
    name: 'Salt Sleep',
    kind: 'drowned',
    line: 'The hints cost more than the room was worth and the salt takes the rest.',
    epilogue: 'Somewhere above, a bell rings once for a player who asked too often.',
  },
];

/** How many endings the vault can reach. */
export const ENDING_COUNT = ENDINGS.length;

/** The medals, best first, each with the score it needs. */
export const MEDALS = [
  { id: 'gold', name: 'Gold Medal', minScore: 2200, colour: '#f6c85f' },
  { id: 'silver', name: 'Silver Medal', minScore: 1600, colour: '#cfd8dc' },
  { id: 'bronze', name: 'Bronze Medal', minScore: 900, colour: '#cd7f32' },
  { id: 'none', name: 'No Medal', minScore: -Infinity, colour: '#7d8a8c' },
];

/** The difficulty by id, falling back to the middle tide. */
export function difficultyById(id) {
  return DIFFICULTY_TIDES.find((tide) => tide.id === id) ?? DIFFICULTY_TIDES[1];
}

/** The medal a score earns. */
export function medalForScore(score) {
  return MEDALS.find((medal) => score >= medal.minScore) ?? MEDALS[MEDALS.length - 1];
}

/** The ending with a given id. */
export function endingById(id) {
  return ENDINGS.find((ending) => ending.id === id) ?? ENDINGS[0];
}

/**
 * Decide the ending from what the escape reached. A room that filled is always a drowning, and a
 * hatch opened with three bolts out is always an escape; the exact ending then says how well.
 */
export function chooseEnding(state) {
  if (state.endingId) return endingById(state.endingId);
  if (state.notch >= 24) {
    return endingById(state.wrongOrderOpenings >= 2 ? 'the-wrong-order-flood' : 'the-room-fills');
  }
  if (state.secondsLeft <= 0) return endingById('the-drowned-ledger');
  if (state.score <= 0) return endingById('salt-sleep');
  if (state.locksOpen < 3) return endingById('the-hatch-sealed');
  if (state.hintsUsed === 0 && state.cluesFound.length >= 4) return endingById('the-tidemasters-heir');
  if (state.hintsUsed === 0) return endingById('the-silent-ebb');
  if (state.notch >= 18) return endingById('salt-and-luck');
  return endingById('sunrise-through-the-hatch');
}

/** The score for an escape that got out, from locks, clues, tide, time and hints. */
export function escapeScore(state) {
  const timeBonus = Math.max(0, Math.round(state.secondsLeft / 6));
  return Math.max(0, state.score + 260 * state.locksOpen + 40 * state.cluesFound.length + timeBonus);
}

/** A gauge reading for the HUD, such as "TIDE 7 of 24 · 29 percent". */
export function gaugeReadout(notch) {
  return `TIDE ${notch} / 24 · ${Math.round((notch / 24) * 100)}%`;
}
