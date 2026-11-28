// Lullock — input: the mouse and the keyboard. Drag a ring to turn it, or
// pick a ring with 1, 2, 3 (Tab cycles) and turn it with the arrow keys or
// A and D. Nothing here draws or sounds; it moves the rings and calls back
// when a ring settles or the session should begin, end or restart.

import { TURN_SPEED_DEGREES } from './config.js';
import { angleAtPoint, ringAtPoint, settleRingIfNear, wrapAngle } from './world.js';

/**
 * Wire the canvas and the keyboard to a session.
 * callbacks: onSettle(moonPosition), onBegin(), onRestart(), onFirstTouch().
 */
export function attachInput(canvas, state, callbacks) {
  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const settle = (ringIndex) => {
    const moon = settleRingIfNear(state, ringIndex);
    if (moon) callbacks.onSettle(moon);
  };

  canvas.addEventListener('pointerdown', (event) => {
    callbacks.onFirstTouch();
    const { x, y } = toLocal(event);
    if (state.phase === 'cover') {
      callbacks.onBegin();
      return;
    }
    if (state.phase === 'end') {
      callbacks.onRestart();
      return;
    }
    if (state.phase !== 'play') return;
    const ringIndex = ringAtPoint(x, y);
    if (ringIndex === -1 || state.rings[ringIndex].locked) return;
    state.selected = ringIndex;
    state.dragRing = ringIndex;
    state.dragLastAngle = angleAtPoint(x, y);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (state.dragRing === -1 || state.phase !== 'play') return;
    const { x, y } = toLocal(event);
    const ring = state.rings[state.dragRing];
    if (ring.locked) {
      state.dragRing = -1;
      return;
    }
    const angle = angleAtPoint(x, y);
    ring.angle += wrapAngle(angle - state.dragLastAngle);
    state.dragLastAngle = angle;
    settle(state.dragRing);
  });

  const endDrag = () => {
    state.dragRing = -1;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.repeat && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'a' && event.key !== 'A' && event.key !== 'd' && event.key !== 'D') return;
    callbacks.onFirstTouch();
    const key = event.key;
    if (key === '1' || key === '2' || key === '3') {
      state.selected = Number(key) - 1;
      return;
    }
    if (key === 'Tab') {
      event.preventDefault();
      state.selected = (state.selected + 1) % state.rings.length;
      return;
    }
    if (state.phase === 'cover' && (key === 'Enter' || key === ' ')) {
      callbacks.onBegin();
      return;
    }
    if (state.phase === 'end' && (key === 'r' || key === 'R' || key === 'Enter' || key === ' ')) {
      callbacks.onRestart();
      return;
    }
    if (state.phase === 'cover' || state.phase === 'end') {
      if (key.length === 1 || key === 'Enter' || key === ' ') {
        if (state.phase === 'cover') callbacks.onBegin();
        else callbacks.onRestart();
      }
      return;
    }
    if (state.phase !== 'play') return;
    if (key === 'ArrowLeft' || key === 'a' || key === 'A' || key === 'ArrowRight' || key === 'd' || key === 'D') {
      event.preventDefault();
      state.keysHeld.add(key.toLowerCase());
    }
  });

  window.addEventListener('keyup', (event) => {
    state.keysHeld.delete(event.key.toLowerCase());
  });
}

/** Turn the selected ring from the keys held down, once per frame. */
export function updateKeyboardTurning(state, dt, onSettle) {
  if (state.phase !== 'play') return;
  const ring = state.rings[state.selected];
  if (!ring || ring.locked) return;
  let direction = 0;
  if (state.keysHeld.has('arrowleft') || state.keysHeld.has('a')) direction -= 1;
  if (state.keysHeld.has('arrowright') || state.keysHeld.has('d')) direction += 1;
  if (direction === 0) return;
  ring.angle += (direction * TURN_SPEED_DEGREES * Math.PI * dt) / 180;
  const moon = settleRingIfNear(state, state.selected);
  if (moon) onSettle(moon);
}
