# Lullock — Moon Dial, a bedtime puzzle

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/androyesfernandez/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/androyesfernandez/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a slow bedtime puzzle. Three concentric rings of moon phases turn
around a sleeping moon; line each ring's glowing full moon up on the gold
spoke at the top and the ring settles with a soft chime. Every settled ring
dims the sky one step toward night — dusk rose, violet dusk, deep twilight,
full night — and quiets the soft hum. When all three rings are settled, the
moon sets behind the sleeping hills and rooftops, and a slow breathing cue
closes the session: breathe in for four seconds, breathe out for six, three
breaths, then "goodnight." There is no score, no timer, no fail state and no
hurry.

## How to open it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — no install, no network:

```
node serve.ts
```

then open http://localhost:8080

## How to play

- Drag a ring with the mouse, or pick a ring with keys `1`, `2`, `3`
  (`Tab` cycles) and turn it with `←` `→` (or `A` `D`).
- When a bright moon comes close to the gold line it snaps into place.
- After the third ring settles, watch the moon set, breathe with the halo,
  and press `R` or tap to begin a fresh sky.
