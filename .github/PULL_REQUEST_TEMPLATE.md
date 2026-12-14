## What this changes

<!-- One or two sentences: the fix or feature, and why. Link the issue if
     there is one (Fixes #123). -->

## How I tested it

<!-- There is no build step or test suite: say how you ran the game
     (node serve.ts / opened game/index.html) and what you played through.
     If gameplay changed, include a ?seed= that shows the before/after. -->

## Checklist

- [ ] The change is focused (one fix or one feature)
- [ ] New content (cards/enemies/relics/potions/events) is data, not engine code, where possible
- [ ] Any new randomness goes through `game/src/random.js` (seed replays stay exact)
- [ ] `render.js` still never mutates game state
- [ ] Balance numbers were tuned in `game/src/config.js` / data tables first
