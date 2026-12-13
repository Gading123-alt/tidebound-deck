# ember-ledger-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gading123-alt/ember-ledger-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Gading123-alt/ember-ledger-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**EMBER LEDGER — Burn a card. Collect the interest.**

A complete roguelike deckbuilder in plain HTML/CSS/JS, no build step, no assets,
no network. You are the Auditor descending the Vault of Unpaid Debts: 12 branching
floors of fights, elites, shops, rests, events and treasure, ending at MAMMON,
THE COLLECTOR. Enemies telegraph their exact intent every turn; your hand, energy,
draw/discard/ash piles and relics are always on screen.

The signature mechanic is **burning**: exhaust a card from your hand to gain an
Ember now, and when the deck reshuffles that card returns from the ash pile
**upgraded**. Weak cards become investments. 36 cards (attacks, skills, powers),
14 debtor types with readable intent patterns, 8 relics, synthesised WebAudio
sound and music, and a procedurally painted ember-vault backdrop.

Controls: click a card then a target enemy · BURN button or `B` burns ·
keys `1`–`9` select · `E` ends the turn · `M` map · `D` deck · `H` help.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 — or hand the entry in with:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
