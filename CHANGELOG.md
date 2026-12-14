# Changelog

All notable changes to ASHEN PACT are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-12-13

First public release: a complete roguelike deckbuilder that runs offline in a
desktop browser, with no build step and no dependencies.

### Added

- Three acts of branching maps (9 rows × 3 nodes per act): fights, elites,
  rests, shops and events, each act ending in a boss fight.
- 28 cards plus 1 curse, combining into Burn, block and Strength archetypes;
  card text is generated from the same data the combat engine resolves.
- 12 enemies across the three acts, each telegraphing its next move as a
  visible intent before it acts.
- 12 relics, 3 potions and 6 choice-driven map events.
- Status system: Burn, Weak, Vulnerable, Frail, Strength, Thorns and Block.
- Card rewards (pick 1 of 3), gold economy, shops with card removal, and
  rest sites that heal 40% or upgrade a card.
- Meta progression stored locally: best act, gold and wins, 12 achievements,
  a daily run, and deterministic seed replay via `?seed=`.
- Zero-asset presentation: canvas-drawn art and WebAudio-synthesized sound,
  no image or audio files.
- Keyboard and mouse controls (click, 1–5, Space, P, Esc, M).
- `serve.ts`, a tiny static server for local play on Node 22+.
