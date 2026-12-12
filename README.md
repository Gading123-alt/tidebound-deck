# TIDEBOUND: Drown Your Hand to Win

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gading123-alt/tidebound-deck/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gading123-alt/tidebound-deck/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about a lighthouse keeper whose cards get
**stronger when they drown**. Climb 15 flooded floors, build a deck
from 36 cards and 18 relics, and sink the Drowned King.

## The one mechanic everything bends around: the Tide

- The Tide rises **+2 every turn** (cards can raise it faster).
- At Tide **6+** your hand is **SOAKED**: every card flips to its
  soaked face — bigger numbers, extra effects — and costs **1 less**.
- At Tide **10** the **Tide Crash** smashes every enemy for 8 and the
  water ebbs back to 2. Drowning your hand on purpose is the plan;
  the threat is that enemies hit hardest while you wait for the wave.

## What is in the run

- **15-floor branching map** — battles, elites (relic guards), rest
  sites (heal / upgrade / commune), a tide shop, story events with
  real choices, and a boss floor.
- **36 cards**, each with dry + soaked text; **14 creatures** with
  readable intents (attack / defend / buff / hex) that cycle in a
  learnable pattern; **18 relics** that bend the tide rules;
  **8 events**; statuses: Block, Strength, Weak, Vulnerable, Brine.
- Seeded runs (same seed, same sea), localStorage resume, keyboard
  play (1–9 cards, E end turn, M map, D deck), synthesized WebAudio
  splashes and bells, procedural canvas sea that rises with the tide.
- Zero dependencies, zero network: open `game/index.html` and play.

## Structure

- `game/index.html` + `game/style.css` — shell and the whole look.
- `game/js/data-cards.js` — 36 cards, dry/soaked faces as data.
- `game/js/data-enemies.js` — 14 creatures, intent cycles, encounters.
- `game/js/data-relics.js` / `data-events.js` — 18 relics, 8 events.
- `game/js/combat.js` — the tide engine: soak, crash, statuses.
- `game/js/mapgen.js` — branching 15-floor map generation.
- `game/js/render*.js` — combat, hand, map, draft, shop, event screens.
- `game/js/art.js` — procedural sea, keeper and creature SVG art.
- `game/js/audio.js` — WebAudio synth, no audio files.
- `main.ts` — hands `game/` + `screenshots/` + dossier to the grader.
- `screenshots/` — 4 real renders: soaked elite fight, drowned map,
  reward draft, the Drowned King at Tide 8.

## Verification

- Cold-played headless in Chromium: title → map → combat → draft →
  rest/shop/event → boss, no console errors.
- Combat math unit-checked in Node (soak threshold, crash, brine,
  vulnerable rounding, energy costs).
- Dossier built with the kit library and size-checked against caps.
