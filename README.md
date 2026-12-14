# ASHEN PACT — A Deckbuilder's Descent

A complete roguelike deckbuilder that runs offline in a desktop browser — no build step, no dependencies, no accounts. Three acts, one spire, and a deck that learns to kill.

![Title screen](screenshots/1-title.jpg)

Pick a path through a branching map of fights, elites, rests, shops and events. Build a deck from 28 cards that combine into Burn, block and Strength plans. Read every enemy's intent before it acts, draft relics, brew potions, and break the Pactkeeper at the top of the spire — or die and start the pact over.

## Features

- **Three acts, branching maps** — each act is 9 rows of 3 nodes (fights, elites, rests, shops, events) ending in a boss fight. Elites pay out relics; every path is a trade-off.
- **28 cards + 1 curse** — attacks, skills and powers that combine into Burn, block and Strength archetypes. Card text is generated from the same data the combat engine resolves, so the words and the effect can never disagree.
- **12 enemies with visible intents** — every enemy shows its next move (attack, block, buff, hex) before it acts, so losses are your fault, not the dice's.
- **12 relics, 3 potions, 6 events** — run-long modifiers, one-use flasks, and short scenes with real choices: gold, blood, curses, duels.
- **Statuses that interact** — Burn, Weak, Vulnerable, Frail, Strength, Thorns and Block, resolved in a fixed order every turn.
- **Meta progression** — best act, gold and wins tracked locally, 12 achievements, a daily run, and full seed replay: append `?seed=1154` to the URL and the same run unfolds again.
- **Zero-asset presentation** — all art is drawn on canvas at runtime and all sound is synthesized with WebAudio oscillators. There are no image or audio files to load.

## Screenshots

| Combat — hand, intents, statuses | Branching map |
| --- | --- |
| ![Combat](screenshots/2-play.jpg) | ![Map](screenshots/3-map.jpg) |

| Card reward — pick 1 of 3 | Title screen |
| --- | --- |
| ![Reward](screenshots/4-reward.jpg) | ![Title](screenshots/1-title.jpg) |

## How to play

The game is a static page. Either open `game/index.html` directly in a desktop browser, or serve it locally (Node 22+):

```sh
node serve.ts
# then open http://localhost:8080
```

Any static file server pointed at `game/` works just as well.

| Control | Action |
| --- | --- |
| Click a card | Select it (click again, or click an enemy, to play it) |
| 1–5 | Select / play a hand card |
| Space | End turn |
| P | Use a potion |
| Esc | Cancel selection |
| M | Mute |

| System | How it works |
| --- | --- |
| Deck, hand, energy | Draw 5 a turn, 3 energy a turn; the discard pile reshuffles |
| Enemy intents | Every enemy telegraphs its next move before it acts |
| Map | 3 acts × 9 rows of branching nodes; elites pay relics; a boss ends each act |
| Rewards | Gold, 1 of 3 cards (4 with the Lucky Die relic), relics, potions |
| Shop & rest | Buy cards, relics and potions; remove a card; heal 40% or upgrade a card |
| Events | 6 scenes with real choices — gold, blood, curses, duels |
| Meta | Best act and wins, 12 achievements, daily run, seed replay with `?seed=` |

## Project structure

The game is plain JavaScript (ES modules) under `game/src/` — 17 small modules, each with one job:

| Module | Responsibility |
| --- | --- |
| `config.js` | Canvas, run rules, acts and map shape — everything the game balances on |
| `random.js` | Seeded RNG (sfc32); same seed, same run |
| `cards.js` | The card pool as data; `cardText()` writes the text on each card |
| `enemies.js` | The bestiary: 12 enemies, each cycling a move list |
| `relics.js` / `potions.js` / `events.js` | Relics, potions and map events, all as data |
| `map.js` | Branching map generation with guaranteed connectivity |
| `combat.js` | The turn engine: draw, play, end turn, enemies act |
| `run.js` | One descent through three acts: deck, gold, relics, potions, map |
| `render.js` | Canvas rendering of every screen and the card art; never mutates state |
| `input.js` | Mouse and keyboard |
| `audio.js` | Synthesized sound — WebAudio oscillators, no audio files |
| `particles.js` | Particles and floating damage numbers (presentation only) |
| `save.js` | Best runs and achievements in `localStorage` |
| `shots.js` | Deterministic bot that stages scenes for screenshots |
| `main.js` | Bootstrap: screens, run lifecycle, input wiring |

`serve.ts` is a tiny static server for local play. `main.ts` and `vendor/` build a self-contained dossier of the game (used for packaging); they are not needed to play or develop the game itself.

## Development

There is no build step and nothing to install. Edit a module under `game/src/`, reload the page, and you are running the new code. A few conventions keep the codebase honest:

- **Data over code**: cards, enemies, relics, potions and events are plain data objects. Adding content usually means adding an entry, not touching the engine.
- **The renderer never mutates state**: `render.js` reads the run; `combat.js` and `run.js` own all changes.
- **Determinism**: all randomness flows through `random.js`. If you add a random choice, route it through the seeded RNG so `?seed=` replays stay exact.
- **Balance lives in `config.js`**: tune numbers there first before reaching for engine changes.

To reproduce a specific run while debugging, load the game with `?seed=<number>` — the map, shuffles and enemy moves will repeat exactly.

## Contributing

Bug reports, balance feedback and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to file an issue or propose a change. If you found a run that felt unfair, include the seed — it makes the report reproducible.

## License

[MIT](LICENSE) © 2026 tanglangbc

SPDX-License-Identifier: MIT
