# Contributing to ASHEN PACT

Thanks for taking an interest in the game. Bug reports, balance feedback and
pull requests are all welcome.

## Reporting a bug

Open an issue with the **Bug report** template. The single most useful thing
you can include is the **seed** of the run where it happened (the `?seed=`
value in the URL, or the seed shown for the daily run) — with the seed, the
exact run can be replayed and the bug reproduced deterministically. Also note
your browser and what you expected to happen versus what happened.

## Suggesting a feature or balance change

Open an issue with the **Feature request** template. For balance feedback,
describe the situation (act, deck archetype, enemy) rather than just the
card: most tuning happens in `game/src/config.js` and the data tables, and
context makes a change much easier to judge.

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make your change. There is no build step: edit the modules under
   `game/src/`, then run the game (`node serve.ts`, open
   http://localhost:8080) and play through the affected part.
3. Keep the change focused — one fix or one feature per pull request.
4. Fill in the pull request template, including how you tested it. If the
   change affects gameplay, a seed that shows the before/after is ideal.

## Code style

Plain JavaScript ES modules, no dependencies, no build step. Match the style
of the file you are editing: small modules with one job, content (cards,
enemies, relics, potions, events) as data, all randomness through
`game/src/random.js` so seed replays stay exact, and the renderer
(`render.js`) never mutating game state.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE).
