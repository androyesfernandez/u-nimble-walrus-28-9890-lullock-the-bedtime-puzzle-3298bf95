// Lullock — state: one object that holds the whole session. Rings and
// their locks, how dim the night has grown, where the breath is, which
// screen the player is on. Pure data; world.js moves it, render.js paints it.

import { BREATH, DIAL, DIM_STEPS, GLYPHS_PER_RING, HUM_LEVELS } from './config.js';
import { randomStartOffsets } from './world.js';

// The screens a session moves through, in order.
export const PHASES = ['cover', 'play', 'moonset', 'breath', 'end'];

/** A fresh session: rings at randomised offsets, nothing settled yet. */
export function createState(seed) {
  const offsets = randomStartOffsets(seed);
  return {
    seed,
    phase: 'cover',
    // One entry per ring, inner to outer: its turn, whether it has settled,
    // and which glyph around it is the glowing full moon.
    rings: DIAL.radii.map((radius, i) => ({
      radius,
      angle: offsets[i],
      locked: false,
      fullIndex: 0,
      glyphCount: GLYPHS_PER_RING,
    })),
    // Which ring the keyboard turns (0 inner, 1 middle, 2 outer).
    selected: 2,
    // The dimming: the value on screen eases toward the target.
    dim: 0,
    dimTarget: DIM_STEPS[0],
    humLevel: HUM_LEVELS[0],
    humTarget: HUM_LEVELS[0],
    // The moon's slow setting, 0 at the dial to 1 half-set behind the hills.
    moonset: 0,
    // The breathing cue: which breath, in or out, seconds into the half.
    breath: { index: 0, half: 'in', t: 0 },
    // Gold sparkles that burst when a ring settles.
    sparkles: [],
    // Keys held down right now, for smooth keyboard turning.
    keysHeld: new Set(),
    // The ring a pointer drag is turning, or -1 when none.
    dragRing: -1,
    dragLastAngle: 0,
    // Stars are fixed for the session so they never jump around.
    stars: makeStars(seed),
    // Seconds since the session began, for gentle twinkling.
    elapsed: 0,
  };
}

/** How many rings have settled. */
export function lockedCount(state) {
  return state.rings.filter((ring) => ring.locked).length;
}

/** The dimming target for the rings settled so far. */
export function computeDimTarget(state) {
  return DIM_STEPS[Math.min(lockedCount(state), DIM_STEPS.length - 1)];
}

/** The hum's target volume for the rings settled so far. */
export function computeHumTarget(state) {
  return HUM_LEVELS[Math.min(lockedCount(state), HUM_LEVELS.length - 1)];
}

/** How full the breathing halo is right now, 0 at rest to 1 at full inhale. */
export function fillBreathHalo(state) {
  const { half, t } = state.breath;
  if (half === 'in') return easeInOut(Math.min(t / BREATH.inhale, 1));
  return 1 - easeInOut(Math.min(t / BREATH.exhale, 1));
}

/** Reset a session to a fresh randomised sky, back at the cover. */
export function resetState(state, seed) {
  const fresh = createState(seed);
  Object.keys(fresh).forEach((key) => {
    state[key] = fresh[key];
  });
}

function easeInOut(x) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/** The night's stars: fixed positions and twinkle phases for the session. */
function makeStars(seed) {
  let s = seed >>> 0 || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < 120; i++) {
    stars.push({
      x: next() * 1280,
      y: next() * 560,
      r: 0.5 + next() * 1.3,
      phase: next() * Math.PI * 2,
      speed: 0.4 + next() * 0.9,
    });
  }
  return stars;
}
