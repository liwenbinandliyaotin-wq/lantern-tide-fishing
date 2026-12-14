# 🏮 Lantern Tide — a dawn fishing day

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/competitions/best-fishing-game-20261213-1200?ref=shfzq9y6)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/liwenbinandliyaotin-wq/lantern-tide-fishing/rank.svg)](https://make.fun/competitions/best-fishing-game-20261213-1200?ref=shfzq9y6)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/liwenbinandliyaotin-wq/lantern-tide-fishing/reward.svg)](https://make.fun/competitions/best-fishing-game-20261213-1200?ref=shfzq9y6)

One dawn, one dock, twelve casts. Aim with the mouse, hold to charge your
cast, click the instant a fish bites, then reel it in while keeping the line
tension in the green zone — push too hard and the line snaps. Every catch is
weighed, priced in coins and written into the day log; between casts, spend
coins in the dockside shop on a better rod, silk line and glow bait. Far
water hides rarer fish, from the humble Dawn Minnow to the legendary Gilded
Sturgeon. At dusk the day summary totals what the day was worth and grades
you S–D.

## Play

Static files, no build step, no network requests:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static HTTP server in desktop Chrome.

Controls: mouse aims · hold mouse/Space to charge, release to cast · click
or Space on the bite · hold to reel, release to ease tension · **B** shop ·
**1–3** buy · **P** pause · **M** mute · **R** new day. Add `?seed=N` for a
reproducible lake.

## Layout

- `game/` — the game (Canvas 2D, hand-drawn art, synthesized WebAudio bleeps)
  - `src/main.js` — state, input, cast → bite → reel → log → shop loop
  - `src/render.js` — dawn sky, split-view lake, dock, fish, HUD and panels
  - `src/species.js` — fish table, shop upgrades, day ranks
  - `src/random.js` — seeded RNG · `src/audio.js` — synthesized sound
- `screenshots/` — title, mid-reel and day-summary renders
- `main.ts` — copies `game/` + `screenshots/` to `/output` (or
  `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Built for the make.fun best fishing game bounty:
https://make.fun/competitions/best-fishing-game-20261213-1200?ref=shfzq9y6
