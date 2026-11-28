// Lullock — world: the dial's geometry, the randomised night sky and the
// settling rule. This file knows where the moons are and when one has found
// the gold spoke; it never draws anything.

import { DIAL, GLYPHS_PER_RING, SNAP_DEGREES } from './config.js';

// A small seeded generator, so a session's sky is fixed once it is dealt.
export function mulberry32(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The three rings' starting turns, one per ring. Each is random, and each
 * keeps its full moon well clear of the spoke, so no ring starts settled.
 */
export function randomStartOffsets(seed) {
  const rand = mulberry32(seed);
  const step = (Math.PI * 2) / GLYPHS_PER_RING;
  return DIAL.radii.map(() => {
    let angle = rand() * Math.PI * 2;
    // Nudge the turn until the full moon sits at least 30 degrees from
    // the top of the dial.
    while (Math.abs(wrapAngle(angle - DIAL.spokeAngle)) < (30 * Math.PI) / 180) {
      angle += step / 2;
    }
    return angle;
  });
}

/** The angle, around the dial, of a ring's glowing full moon. */
export function fullMoonAngle(ring) {
  const step = (Math.PI * 2) / ring.glyphCount;
  return ring.angle + ring.fullIndex * step;
}

/** The angle of one glyph around its ring. */
export function glyphAngle(ring, glyphIndex) {
  const step = (Math.PI * 2) / ring.glyphCount;
  return ring.angle + glyphIndex * step;
}

/** The smallest signed turn between two angles, in radians. */
export function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Settle a ring whose full moon has come close to the spoke: snap the moon
 * exactly onto the gold line, lock the ring so it cannot move again, and
 * report the moon's place so the caller can burst sparkles there.
 * Returns the settled moon's position, or null when nothing settles.
 */
export function settleRingIfNear(state, ringIndex) {
  const ring = state.rings[ringIndex];
  if (!ring || ring.locked) return null;
  const gap = wrapAngle(fullMoonAngle(ring) - DIAL.spokeAngle);
  if (Math.abs(gap) > (SNAP_DEGREES * Math.PI) / 180) return null;
  ring.angle -= gap;
  ring.locked = true;
  const a = DIAL.spokeAngle;
  return {
    x: DIAL.cx + Math.cos(a) * ring.radius,
    y: DIAL.cy + Math.sin(a) * ring.radius,
  };
}

/** Which ring, if any, a point on the screen belongs to, by its distance. */
export function ringAtPoint(x, y) {
  const dx = x - DIAL.cx;
  const dy = y - DIAL.cy;
  const d = Math.hypot(dx, dy);
  for (let i = 0; i < DIAL.radii.length; i++) {
    if (Math.abs(d - DIAL.radii[i]) <= DIAL.band) return i;
  }
  return -1;
}

/** The pointer's angle around the dial's centre. */
export function angleAtPoint(x, y) {
  return Math.atan2(y - DIAL.cy, x - DIAL.cx);
}
