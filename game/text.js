// Lullock — text: every word the game shows, in one place. The cover's
// title and instructions, the goal line and night marker during play, and
// the closing "goodnight." Nothing here draws the dial or the sky.

import { INK, INK_DIM } from './config.js';
import { lockedCount } from './state.js';

const SERIF = 'Georgia, "Times New Roman", serif';

function centred(ctx, text, x, y, font, colour) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

/** The cover: title, subtitle, the how-to-play block and the call to begin. */
export function drawCoverText(ctx) {
  centred(ctx, 'LULLOCK', 640, 92, '300 78px ' + SERIF, INK);
  centred(ctx, 'Moon Dial — a bedtime puzzle', 640, 148, 'italic 28px ' + SERIF, INK_DIM);
  centred(
    ctx,
    'Drag a ring, or choose one with 1  2  3 and turn it with ←  →, to line each bright moon up on the gold line.',
    640,
    640,
    '21px ' + SERIF,
    INK,
  );
  centred(
    ctx,
    'Each settled ring dims the sky and quiets the hum, until the moon sets and we breathe together. No score, no hurry — a new sky each night.',
    640,
    668,
    '21px ' + SERIF,
    INK_DIM,
  );
  centred(ctx, 'click or press any key to begin', 640, 700, 'italic 20px ' + SERIF, INK_DIM);
}

/** The goal line at the top of the screen, and the night step marker. */
export function drawPlayText(ctx, state) {
  centred(ctx, 'line each bright moon up on the gold line', 640, 42, '26px ' + SERIF, INK);
  drawNightMarker(ctx, state);
}

/** Three small moon dots that fill in as rings settle, with their label. */
export function drawNightMarker(ctx, state) {
  const settled = lockedCount(state);
  const label = `night ${settled} of 3`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.font = '20px ' + SERIF;
  ctx.fillStyle = INK_DIM;
  ctx.fillText(label, 1240, 42);
  const dotsX = 1240 - ctx.measureText(label).width - 18;
  for (let i = 0; i < 3; i++) {
    // The dots fill left to right as the night deepens.
    const x = dotsX - (2 - i) * 26;
    ctx.beginPath();
    ctx.arc(x, 42, 8, 0, Math.PI * 2);
    if (i < settled) {
      ctx.fillStyle = '#e8c268';
      ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(255, 243, 221, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
}

/** The closing screen: "goodnight." and how to begin a fresh sky. */
export function drawEndText(ctx) {
  centred(ctx, 'goodnight.', 640, 330, '300 64px ' + SERIF, INK);
  centred(ctx, 'press R or tap to drift off again', 640, 400, 'italic 22px ' + SERIF, INK_DIM);
}
