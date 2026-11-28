// Lullock — main: the wiring. It builds the session, runs the frame loop,
// eases the dimming and the hum toward their targets, moves the session
// through its screens, and hands the canvas to the renderers.

import { MOONSET_SECONDS, VIEW } from './config.js';
import { LullockAudio } from './audio.js';
import { drawBreath, updateBreath } from './breath.js';
import { attachInput, updateKeyboardTurning } from './input.js';
import { drawScene } from './render.js';
import { applyShot } from './shots.js';
import { computeDimTarget, computeHumTarget, createState, lockedCount, resetState } from './state.js';
import { drawCoverText, drawEndText, drawPlayText } from './text.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) ? seedParam : Math.floor(Math.random() * 2147483647);
const state = createState(seed);
const staged = applyShot(state, params);

const audio = new LullockAudio();

/** Burst gold sparkles where a ring has just settled. */
function burstSparkles(moon) {
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 26 + Math.random() * 42;
    state.sparkles.push({
      x: moon.x,
      y: moon.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      maxAge: 1.1 + Math.random() * 0.5,
    });
  }
}

/** A ring has settled: chime, sparkle, and ease the night one step darker. */
function onSettle(moon) {
  burstSparkles(moon);
  audio.playLockChime();
  state.dimTarget = computeDimTarget(state);
  state.humTarget = computeHumTarget(state);
  audio.setHumLevel(state.humTarget);
  if (lockedCount(state) === state.rings.length) {
    state.phase = 'moonset';
    state.moonset = 0;
  }
}

function beginSession() {
  state.phase = 'play';
}

function restartSession() {
  const freshSeed = Math.floor(Math.random() * 2147483647);
  resetState(state, freshSeed);
}

attachInput(canvas, state, {
  onSettle,
  onBegin: beginSession,
  onRestart: restartSession,
  onFirstTouch: () => audio.ensure(),
});

let last = performance.now();

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  state.elapsed += dt;

  // The keyboard turns the selected ring a little each frame.
  updateKeyboardTurning(state, dt, onSettle);

  // The dimming and the hum ease toward their targets — never a jump.
  state.dim += (state.dimTarget - state.dim) * Math.min(dt * 1.4, 1);
  if (Math.abs(state.dimTarget - state.dim) < 0.001) state.dim = state.dimTarget;
  state.humLevel += (state.humTarget - state.humLevel) * Math.min(dt * 1.4, 1);
  audio.setHumLevel(state.humLevel);

  // The sparkles drift and fade.
  for (const s of state.sparkles) s.age += dt;
  state.sparkles = state.sparkles.filter((s) => s.age < s.maxAge);

  // The moon sets, then the breathing cue runs its three breaths.
  if (state.phase === 'moonset') {
    state.moonset = Math.min(state.moonset + dt / MOONSET_SECONDS, 1);
    if (state.moonset >= 1) {
      state.phase = 'breath';
      state.breath = { index: 0, half: 'in', t: 0 };
      audio.playBreathTone(true);
    }
  } else if (state.phase === 'breath') {
    const before = state.breath.half;
    const done = updateBreath(state, dt);
    if (state.breath.half !== before) audio.playBreathTone(state.breath.half === 'in');
    if (done) state.phase = 'end';
  }

  drawScene(ctx, state);
  if (state.phase === 'cover') drawCoverText(ctx);
  else if (state.phase === 'play') drawPlayText(ctx, state);
  else if (state.phase === 'breath') drawBreath(ctx, state);
  else if (state.phase === 'end') drawEndText(ctx);

  requestAnimationFrame(frame);
}

// A staged screenshot must not keep animating: freeze the moon-set and the
// breath where the pose put them, so the capture is the state it claims.
if (!staged) requestAnimationFrame(frame);
else {
  state.elapsed = 2;
  drawScene(ctx, state);
  if (state.phase === 'cover') drawCoverText(ctx);
  else if (state.phase === 'play') drawPlayText(ctx, state);
  else if (state.phase === 'breath') drawBreath(ctx, state);
}
