// Lullock — breath: the closing breathing cue. One pulsing halo and one
// consolidated block of words: the big line says breathe in, then breathe
// out, and under it a single line carries the pace and the count. Three
// breaths, then the session is done.

import { BREATH, INK, INK_DIM } from './config.js';
import { fillBreathHalo } from './state.js';

/** Advance the breathing cue by dt seconds; true when the last breath ends. */
export function updateBreath(state, dt) {
  const breath = state.breath;
  breath.t += dt;
  const length = breath.half === 'in' ? BREATH.inhale : BREATH.exhale;
  if (breath.t < length) return false;
  breath.t -= length;
  if (breath.half === 'in') {
    breath.half = 'out';
    return false;
  }
  breath.half = 'in';
  breath.index += 1;
  if (breath.index >= BREATH.count) return true;
  return false;
}

/** The halo's radius right now: small at rest, near its largest at full inhale. */
export function breathHaloRadius(state) {
  const fill = fillBreathHalo(state);
  return 62 + fill * 138;
}

/** Draw the halo and the cue's one block of words. */
export function drawBreath(ctx, state) {
  const cx = 640;
  const cy = 330;
  const radius = breathHaloRadius(state);
  const fill = fillBreathHalo(state);

  // The halo: a soft gold ring and a faint filled disc that grows with the breath.
  const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius);
  glow.addColorStop(0, `rgba(242, 216, 148, ${0.1 + fill * 0.1})`);
  glow.addColorStop(0.75, `rgba(242, 216, 148, ${0.05 + fill * 0.08})`);
  glow.addColorStop(1, 'rgba(242, 216, 148, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(242, 216, 148, ${0.35 + fill * 0.45})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // The cue's one block of words, under the halo.
  const word = state.breath.half === 'in' ? 'breathe in' : 'breathe out';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = '300 54px Georgia, "Times New Roman", serif';
  ctx.fillText(word, cx, 578);
  ctx.fillStyle = INK_DIM;
  ctx.font = '20px Georgia, "Times New Roman", serif';
  const breathNo = Math.min(state.breath.index + 1, BREATH.count);
  ctx.fillText(
    `the circle grows as you breathe in · 4 seconds in, 6 seconds out · breath ${breathNo} of ${BREATH.count}`,
    cx,
    622,
  );
}
