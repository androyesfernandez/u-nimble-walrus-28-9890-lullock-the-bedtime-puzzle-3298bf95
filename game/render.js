// Lullock — render: everything the eye sees. The sky and its stars, the
// sleeping hills and rooftops, the dial of moon-phase rings, the gold spoke
// and the setting moon. The words live in text.js, the breathing halo in
// breath.js; this file paints the world they sit in.

import {
  DIAL,
  DIAL_BRIGHT,
  DIAL_NIGHT,
  GOLD,
  GOLD_SOFT,
  SKY_BRIGHT,
  SKY_NIGHT,
  VIEW,
} from './config.js';
import { fullMoonAngle, glyphAngle } from './world.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function blendColour(bright, night, dim) {
  const r = Math.round(lerp(bright[0], night[0], dim));
  const g = Math.round(lerp(bright[1], night[1], dim));
  const b = Math.round(lerp(bright[2], night[2], dim));
  return `rgb(${r}, ${g}, ${b})`;
}

function blendAlpha(bright, night, dim) {
  return lerp(bright, night, dim);
}

/** Paint one frame of the session. */
export function drawScene(ctx, state) {
  const dim = state.dim;
  drawSky(ctx, state, dim);
  drawStars(ctx, state, dim);
  // The setting moon is painted before the horizon, so the hills hide its
  // lower half as it sinks — it sets behind them, never in front of them.
  if (state.phase === 'moonset' || state.phase === 'breath' || state.phase === 'end') {
    drawSettingMoon(ctx, state, dim);
  }
  drawHorizon(ctx, dim);
  if (state.phase === 'moonset') {
    // The dial fades away as its moon leaves it.
    ctx.save();
    ctx.globalAlpha = 1 - state.moonset;
    drawDial(ctx, state, dim);
    ctx.restore();
  } else if (state.phase === 'breath' || state.phase === 'end') {
    // The dial has gone with the day; only the moon and the hills remain.
  } else {
    drawDial(ctx, state, dim);
  }
  drawSparkles(ctx, state);
}

/** The sky: a dusk-rose gradient that sinks into deep indigo, with a warm
 *  glow along the horizon while the evening is still young. */
function drawSky(ctx, state, dim) {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, blendColour(SKY_BRIGHT.top, SKY_NIGHT.top, dim));
  gradient.addColorStop(0.55, blendColour(SKY_BRIGHT.mid, SKY_NIGHT.mid, dim));
  gradient.addColorStop(1, blendColour(SKY_BRIGHT.low, SKY_NIGHT.low, dim));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // The warm glow where the sun has just gone down.
  const glowAlpha = 0.5 * (1 - dim);
  if (glowAlpha > 0.01) {
    const glow = ctx.createRadialGradient(640, 610, 40, 640, 610, 620);
    glow.addColorStop(0, `rgba(255, 214, 150, ${glowAlpha})`);
    glow.addColorStop(1, 'rgba(255, 214, 150, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

/** Stars that fade in as night comes on, each twinkling gently. */
function drawStars(ctx, state, dim) {
  if (dim < 0.05) return;
  for (const star of state.stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(state.elapsed * star.speed + star.phase);
    ctx.fillStyle = `rgba(255, 246, 220, ${(dim * twinkle * 0.9).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The sleeping horizon: two rolling hills and a few rooftops, one or two
 *  tiny warm windows the one visual hook of the scene. */
function drawHorizon(ctx, dim) {
  const hillFar = blendColour([122, 92, 128], [16, 16, 44], dim);
  const hillNear = blendColour([88, 66, 104], [10, 10, 32], dim);
  const roof = blendColour([70, 52, 88], [8, 8, 26], dim);

  // The far hill, rolling gently across the frame.
  ctx.fillStyle = hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.bezierCurveTo(220, 560, 420, 600, 640, 585);
  ctx.bezierCurveTo(860, 570, 1060, 605, 1280, 575);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  // Rooftops tucked into the hills, left and right of the dial.
  drawHouse(ctx, 150, 612, 120, 58, roof, dim, true);
  drawHouse(ctx, 990, 606, 140, 64, roof, dim, false);
  drawHouse(ctx, 1120, 616, 96, 46, roof, dim, true);

  // The near hill, darker, closing the bottom of the frame.
  ctx.fillStyle = hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 660);
  ctx.bezierCurveTo(300, 620, 520, 668, 800, 645);
  ctx.bezierCurveTo(1020, 628, 1180, 662, 1280, 640);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
}

function drawHouse(ctx, x, groundY, w, h, colour, dim, lit) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, groundY - h, w, h);
  // A pitched roof.
  ctx.beginPath();
  ctx.moveTo(x - 8, groundY - h);
  ctx.lineTo(x + w / 2, groundY - h - 30);
  ctx.lineTo(x + w + 8, groundY - h);
  ctx.closePath();
  ctx.fill();
  if (!lit) return;
  // One tiny warm window, glowing against the night.
  ctx.fillStyle = `rgba(255, 210, 122, ${(0.95 - dim * 0.25).toFixed(3)})`;
  ctx.fillRect(x + w / 2 - 7, groundY - h + 16, 14, 18);
}

/** The dial: three ring bands, their moon-phase glyphs, the gold spoke and
 *  the sleeping moon at the centre. The dial darkens with the sky. */
function drawDial(ctx, state, dim) {
  const bandColour = blendColour(DIAL_BRIGHT.band, DIAL_NIGHT.band, dim);
  const bandAlpha = blendAlpha(DIAL_BRIGHT.bandAlpha, DIAL_NIGHT.bandAlpha, dim);
  const spokeColour = blendColour(DIAL_BRIGHT.spoke, DIAL_NIGHT.spoke, dim);
  const spokeAlpha = blendAlpha(DIAL_BRIGHT.spokeAlpha, DIAL_NIGHT.spokeAlpha, dim);
  const moonColour = blendColour(DIAL_BRIGHT.moon, DIAL_NIGHT.moon, dim);

  // The ring bands, inner to outer; a settled ring takes a gold tint.
  for (let i = 0; i < state.rings.length; i++) {
    const ring = state.rings[i];
    ctx.strokeStyle = ring.locked ? `rgba(232, 194, 104, ${0.55 - dim * 0.2})` : bandColour;
    ctx.globalAlpha = ring.locked ? 1 : bandAlpha;
    ctx.lineWidth = DIAL.band;
    ctx.beginPath();
    ctx.arc(DIAL.cx, DIAL.cy, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    // The ring the keyboard turns gets a soft gold rim.
    if (i === state.selected && state.phase === 'play' && !ring.locked) {
      ctx.strokeStyle = 'rgba(232, 194, 104, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(DIAL.cx, DIAL.cy, ring.radius + DIAL.band / 2 + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The moon-phase glyphs around each ring.
  for (const ring of state.rings) {
    for (let g = 0; g < ring.glyphCount; g++) {
      drawGlyph(ctx, ring, g, dim, moonColour);
    }
  }

  // The gold spoke, from the centre to the top edge of the dial, with its
  // large diamond marker — about twice a small marker's size.
  ctx.strokeStyle = spokeColour;
  ctx.globalAlpha = spokeAlpha;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(DIAL.cx, DIAL.cy - DIAL.centreMoonRadius - 6);
  ctx.lineTo(DIAL.cx, DIAL.cy - DIAL.radii[2] - 8);
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawDiamond(ctx, DIAL.cx, DIAL.cy - DIAL.radii[2] - 8, 17, GOLD);
  drawDiamond(ctx, DIAL.cx, DIAL.cy - DIAL.radii[2] - 8, 9, GOLD_SOFT);

  drawCentreMoon(ctx, DIAL.cx, DIAL.cy, DIAL.centreMoonRadius, moonColour, dim);
}

/** One moon-phase glyph: the full moon glows gold; the rest are quiet and
 *  desaturated so the target stands out even in a small picture. */
function drawGlyph(ctx, ring, glyphIndex, dim, moonColour) {
  const angle = glyphAngle(ring, glyphIndex);
  const x = DIAL.cx + Math.cos(angle) * ring.radius;
  const y = DIAL.cy + Math.sin(angle) * ring.radius;
  const isFull = glyphIndex === ring.fullIndex;
  const r = isFull ? 17 : 13;
  const phase = glyphIndex % 4; // 0 full, 1 gibbous, 2 half, 3 crescent

  if (isFull) {
    ctx.save();
    ctx.shadowColor = 'rgba(242, 216, 148, 0.9)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = moonColour;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = `rgba(232, 194, 104, ${0.9 - dim * 0.25})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  // The other phases: muted slate, drawn as a lit disc with a dark bite.
  const lit = `rgba(178, 182, 198, ${0.85 - dim * 0.3})`;
  const dark = `rgba(60, 58, 86, ${0.9 - dim * 0.3})`;
  if (phase === 2) {
    // Half moon: one lit half.
    ctx.fillStyle = lit;
    ctx.beginPath();
    ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.closePath();
    ctx.fill();
  } else {
    const bite = phase === 1 ? 5 : 9;
    ctx.fillStyle = lit;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.arc(x + bite, y - 1, r - 1, 0, Math.PI * 2);
    ctx.fill();
    if (phase === 3) {
      ctx.fillStyle = lit;
      ctx.beginPath();
      ctx.arc(x - 2, y, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** The centre moon with its soft sleeping face: a closed-eye curve and
 *  gentle crater shading. Sleepy, never cartoonish. */
function drawCentreMoon(ctx, x, y, r, colour, dim) {
  ctx.save();
  ctx.shadowColor = 'rgba(253, 246, 216, 0.55)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Gentle crater shading.
  ctx.fillStyle = `rgba(190, 170, 130, ${0.35 - dim * 0.12})`;
  ctx.beginPath();
  ctx.arc(x - 16, y - 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 14, y + 16, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 18, y - 16, 5, 0, Math.PI * 2);
  ctx.fill();
  // The closed eye: one soft downward curve.
  ctx.strokeStyle = `rgba(120, 100, 80, ${0.75 - dim * 0.2})`;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 12, y - 2, 9, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // A small resting mouth.
  ctx.beginPath();
  ctx.arc(x + 2, y + 14, 6, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
}

/** A diamond marker, drawn as a rotated square. */
function drawDiamond(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size, y);
  ctx.closePath();
  ctx.fill();
}

/** The moon sinking behind the hills: it drifts down from the dial to the
 *  left horizon and ends half-set, still visible, never cropped away. */
function drawSettingMoon(ctx, state, dim) {
  const t = state.moonset;
  const eased = t * t * (3 - 2 * t);
  const startX = DIAL.cx;
  const startY = DIAL.cy;
  const endX = 300;
  const endY = 592;
  const x = startX + (endX - startX) * eased;
  // A gentle arc: the moon rises a little before it sinks.
  const y = startY + (endY - startY) * eased - Math.sin(eased * Math.PI) * 40;
  const moonColour = blendColour(DIAL_BRIGHT.moon, DIAL_NIGHT.moon, dim);
  drawCentreMoon(ctx, x, y, 55, moonColour, dim);
}

/** The gold sparkles that burst when a ring settles, fading as they drift. */
function drawSparkles(ctx, state) {
  for (const s of state.sparkles) {
    const life = 1 - s.age / s.maxAge;
    if (life <= 0) continue;
    ctx.fillStyle = `rgba(242, 216, 148, ${(life * 0.95).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x + s.vx * s.age, s.y + s.vy * s.age, 1 + life * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
