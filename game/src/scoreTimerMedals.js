// The clock, the score and the medals. The clock is the difficulty's own patience, the score starts
// from the difficulty and pays for locks and clues, and the medal is read off the final score.

import { medalForScore } from './tideGaugeAndEndings9.js';

/** The clock's state at the start of an escape. */
export function startClock(difficulty) {
  return { secondsLeft: difficulty.timerSeconds, secondsUsed: 0 };
}

/** Move the clock on by a real number of seconds, clamped at zero. */
export function advanceClock(state, seconds) {
  const step = Math.max(0, Number(seconds) || 0);
  state.secondsLeft = Math.max(0, state.secondsLeft - step);
  state.secondsUsed += step;
  return state.secondsLeft;
}

/** A clock reading, such as "07:12". */
export function formatClock(secondsLeft) {
  const whole = Math.max(0, Math.ceil(secondsLeft));
  const minutes = Math.floor(whole / 60);
  const seconds = whole % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Score for a lock, more when it was the lock the order wanted. */
export function awardLockScore(state, inOrder) {
  const points = inOrder ? 260 : 90;
  state.score += points;
  return points;
}

/** Score taken for a wrong attempt, never below zero. */
export function penaltyForWrongAttempt(state) {
  state.score = Math.max(0, state.score - 60);
  return state.score;
}

/** The medal the current score would earn. */
export function currentMedal(state) {
  return medalForScore(state.score);
}

/** A one line score summary for the ending panel. */
export function scoreSummary(state, finalScore) {
  return `${finalScore} points · ${state.cluesFound.length} clues · ${state.hintsUsed} hints · ${formatClock(state.secondsLeft)} left`;
}
