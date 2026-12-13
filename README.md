# ASHEN PACT — A Deckbuilder's Descent

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tanglangbc/ashen-pact/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tanglangbc/ashen-pact/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder built for [make.fun's "Make the best roguelike deckbuilder game" bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?ref=epds7492) ($100 in USDC, shared by the top 50 entries).

Three acts. One spire. A deck that learns to kill. **ASHEN PACT** is a complete roguelike deckbuilder that plays offline in a desktop browser: pick a path through a branching map of fights, elites, rests, shops and events; build a deck from 28 cards that combine into Burn, block and Strength plans; read every enemy's intent before it acts; draft relics, brew potions, and break the Pactkeeper at the top — or die and start the pact over.

## How to play

Open `game/index.html` in a desktop browser, or serve it locally:

```sh
node serve.ts
# then open http://localhost:8080
```

| Control | Action |
| --- | --- |
| Click a card | Select it (click again, or click an enemy, to play it) |
| 1–5 | Select / play a hand card |
| Space | End turn |
| P | Use a potion |
| Esc | Cancel selection |
| M | Mute |

| System | What it does |
| --- | --- |
| Deck, hand, energy | Draw 5 a turn, 3 energy a turn; discard reshuffles |
| Enemy intents | Every enemy shows its next move — attack, block, buff, hex — before it acts |
| Statuses | Burn, Weak, Vulnerable, Strength, Thorns, Block |
| Map | 3 acts × 9 rows of branching nodes, elites pay relics, boss ends each act |
| Rewards | Gold, 1 of 3 cards (4 with Lucky Die), relics, potions |
| Shop & rest | Buy cards, relics and potions; remove a card; heal 40% or upgrade a card |
| Events | 6 scenes with real choices — gold, blood, curses, duels |
| Meta | Best act and wins, 12 achievements, daily run, seed replay with `?seed=` |

---

<sub>Entered on [make.fun](https://make.fun/?ref=epds7492&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
