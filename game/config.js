// Lullock — config: the numbers that shape the night. Palette stops, the
// dimming steps, the breath timings and the dial geometry. Nothing here
// touches the screen; render.js reads these values to paint it.

export const VIEW = { width: 1280, height: 720 };

// The dial sits in the sky above the horizon line.
export const DIAL = {
  cx: 640,
  cy: 392,
  // Three concentric rings, inner to outer.
  radii: [92, 152, 212],
  band: 30,
  // The gold spoke points straight up.
  spokeAngle: -Math.PI / 2,
  centreMoonRadius: 46,
};

// How many moon-phase glyphs each ring carries; exactly one is a full moon.
export const GLYPHS_PER_RING = 8;

// How far the full moon must be from the spoke before it snaps home.
export const SNAP_DEGREES = 7;

// Keyboard turning speed, degrees per second — gentle, never fast.
export const TURN_SPEED_DEGREES = 46;

// The dimming story: how dark the scene is with 0, 1, 2, 3 rings settled.
// Two rings settled is deep twilight, about 85 percent dimmed.
export const DIM_STEPS = [0, 0.45, 0.85, 1];

// How fast the scene eases toward its dimming target (per second).
export const DIM_EASE_RATE = 0.55;

// The hum's volume with 0, 1, 2, 3 rings settled — quieter each step.
export const HUM_LEVELS = [1, 0.68, 0.42, 0.22];

// The closing breathing cue: seconds in, seconds out, how many breaths.
export const BREATH = { inhale: 4, exhale: 6, count: 3 };

// How long the moon takes to set behind the horizon, in seconds.
export const MOONSET_SECONDS = 5;

// The sky's colours at the bright opening (dusk rose, warm horizon glow)
// and at full night (deep indigo). Everything between is a blend by dim.
export const SKY_BRIGHT = {
  top: [234, 160, 140],
  mid: [217, 127, 146],
  low: [247, 207, 158],
  glow: [255, 214, 150],
};
export const SKY_NIGHT = {
  top: [10, 14, 42],
  mid: [20, 18, 56],
  low: [36, 26, 74],
  glow: [72, 58, 110],
};

// The dial's own colours, bright and at full night: the puzzle object
// darkens with the sky instead of floating bright above it.
export const DIAL_BRIGHT = {
  band: [226, 214, 240],
  bandAlpha: 0.55,
  spoke: [232, 194, 104],
  spokeAlpha: 1,
  moon: [253, 246, 216],
};
export const DIAL_NIGHT = {
  band: [74, 70, 110],
  bandAlpha: 0.34,
  spoke: [150, 122, 62],
  spokeAlpha: 0.72,
  moon: [214, 206, 178],
};

// Gold used for the spoke, the diamond marker and the settled moons.
export const GOLD = '#e8c268';
export const GOLD_SOFT = '#f2d894';

// Cream used for the wording, kept readable as the scene darkens.
export const INK = '#fff3dd';
export const INK_DIM = '#e8dcc8';
