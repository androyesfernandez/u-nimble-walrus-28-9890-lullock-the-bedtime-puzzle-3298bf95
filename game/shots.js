// Lullock — shots: the four staged states for the screenshots. The game
// honours a ?shot= query (with an optional ?seed=) and poses itself: the
// bright opening, one ring settled, deep twilight with two rings settled,
// and the breathing cue near full inhale with the moon half-set. The shipped
// game never uses these poses; every real session starts randomised.

import { BREATH, DIAL, DIM_STEPS } from './config.js';
import { computeDimTarget, computeHumTarget, lockedCount } from './state.js';

/** Pose the session for a screenshot, or leave it alone for real play. */
export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  state.sparkles = [];
  if (shot === 'start') {
    state.phase = 'cover';
    state.dim = 0;
    state.dimTarget = 0;
  } else if (shot === 'play') {
    settleRings(state, 1);
    state.phase = 'play';
    state.dim = DIM_STEPS[1];
    state.dimTarget = DIM_STEPS[1];
  } else if (shot === 'dimmed') {
    settleRings(state, 2);
    state.phase = 'play';
    state.dim = DIM_STEPS[2];
    state.dimTarget = DIM_STEPS[2];
  } else if (shot === 'breath') {
    settleRings(state, 3);
    state.phase = 'breath';
    state.dim = DIM_STEPS[3];
    state.dimTarget = DIM_STEPS[3];
    // The moon has set and rests half behind the hills.
    state.moonset = 1;
    // The first breath, near full inhale, so the halo reads at its largest.
    state.breath = { index: 0, half: 'in', t: BREATH.inhale * 0.92 };
  } else {
    return false;
  }
  state.humTarget = computeHumTarget(state);
  state.humLevel = state.humTarget;
  return true;
}

/** Settle the first n rings onto the spoke, outer ring first. */
function settleRings(state, n) {
  const order = [2, 1, 0];
  for (let i = 0; i < n && i < order.length; i++) {
    const ring = state.rings[order[i]];
    ring.angle = DIAL.spokeAngle;
    ring.locked = true;
  }
  state.dimTarget = computeDimTarget(state);
  // The outer ring is the one the player turns first; keep it selected
  // unless it is already settled.
  state.selected = lockedCount(state) >= 3 ? 0 : 1;
}
