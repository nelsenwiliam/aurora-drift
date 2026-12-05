# Aurora Drift

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/nelsenwiliam/aurora-drift/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/nelsenwiliam/aurora-drift/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A space exploration game for the make.fun **Best Space Exploration Game** bounty
([best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200)).

## The game

You fly the survey ship **Aurora** into the Kestrel Reach. Seven sites wait out there —
a jungle world, a crystal desert, a frozen derelict, a ringed gas giant, a volcanic
forge world, reef ruins, and an anomaly at the far rim that answers the scanner with
silence. Survey them all before the six-minute expedition clock runs out.

- **Fuel is a decision.** Every burn drinks from one tank. Dock at Haven Relay or
  scoop Helium-3 from Solmarr's clouds to refuel — both cost you time and a detour.
- **Time is a decision.** Six minutes, seven sites, one sector 4200 × 3000 units wide.
- **Discoveries change the next move.** Each scan logs a find and pays credits; the
  anomaly at the far rim is worth the most, and reaching it means crossing both
  asteroid belts.
- **Drift you can see.** Newtonian thrust with drag, an engine trail, a flame that
  flickers, and a ship that keeps sliding after you cut the burn.

## Controls

| Input | Action |
| --- | --- |
| W / ↑, A / D, S / ↓ | Thrust, steer, brake |
| Click on space | Autopilot to that point |
| E / Space near a site | Scan it (hold position until the ring closes) |
| Mute button | Toggle sound |

## How to play

Serve `game/` with any static HTTP server and open `game/index.html` in desktop
Chrome. Everything is plain files — no build step, no network request, no library.
All art is drawn in code on canvas; all sound is synthesized with WebAudio.

```sh
# any static server works, for example:
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

## Layout

- `game/index.html` — the page: canvas, HUD, expedition log, title and end screens.
- `game/styles.css` — the interface styling.
- `game/src/main.js` — the loop, states, scanning, docking, scoring.
- `game/src/config.js` — every tuning number, and the seeded random.
- `game/src/world.js` — the sector: planets, station, anomaly, asteroid belts.
- `game/src/ship.js` — thrust, drift, fuel, hull, autopilot.
- `game/src/input.js` — keyboard and mouse.
- `game/src/audio.js` — synthesized sound effects.
- `game/src/log.js` — the discovery log and credits.
- `game/src/render.js` — all canvas drawing: stars, nebulas, planets, ship, minimap.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and
  writes `/output/dossier.json` with `vendor/makefun-game.ts`.
- `screenshots/` — four renders of the game itself, taken in desktop Chrome.

## License

MIT. See `LICENSE`.
