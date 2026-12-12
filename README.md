# Ember Ledger

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Live rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adheyusuf230801-ship-it/best-roguelike-deckbuilder-game-20261212-1600-codex/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Live reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adheyusuf230801-ship-it/best-roguelike-deckbuilder-game-20261212-1600-codex/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

The city drowned. Its debts did not. You are the last ferryman, carrying a lantern through seven flooded vaults to the Bell Warden. A complete original, offline roguelike deckbuilder with 28 cards, eight enemy types, seven passive relics, branching routes, persistent powers, card upgrades and synthesized sound.

## Play

Run `node serve.ts` with Node 22.18 or newer, then open `http://localhost:8080`. Any static server rooted at `game/` also works; no installation or build is needed. All game assets are code under `game/`.

Click or press Enter to start. Choose a glowing map node. Each turn draws five cards and refills three lantern oil. Click a card, then click an enemy for targeted attacks. Wards, powers and effects targeting all enemies play immediately. Read enemy intentions before ending your turn.

- **1–5** selects cards; **Enter / Space** ends your turn.
- **Esc** cancels targeting or closes overlays; **D** opens the full deck.
- **R** starts another seeded crossing after victory or defeat.
- **Block** absorbs damage until your next turn. **Strength** adds damage per hit.
- **Soaked** increases incoming attack damage by 50%; **Glaring** reduces outgoing attack damage by 25%. Durations decrease after the affected side acts.
- **Spent** cards and played powers return next battle. **Beacon** grants block each turn; **Harbor** grants block and one extra oil each turn.

Win battles to select one of three cards or skip. Rest to heal or permanently upgrade a card; spend 30 embers at a rest for extra healing. Treasure rooms offer relics or embers and health. Elites offer more embers and a relic. Defeat the Bell Warden to finish the run.

## Reproducibility and hand-in

`?seed=1` fixes map generation, shuffles, rewards and enemy patterns. A restart advances the seed. Screenshot routes are `?shot=title|map|battle|reward|end&seed=1`; each stages actual play through the same combat rules, settles animations and sets `window.__shotReady`. `shots.json` specifies the four hand-in views. The battle scene wins two vault battles, takes Pocket Furnace and Spark Squall rewards, upgrades Pocket Furnace at a rest, then plays Ember Brand and Barge Shelter in the next encounter. The end shot uses seed 3 for a real greedy-policy victory.

Run `MAKEFUN_OUTPUT_DIR=/tmp/ember-output node main.ts` to copy the game and real browser screenshots and build the official dossier. `vendor/makefun-game.ts` is the unchanged kit library. `screenshots/` holds four real browser captures from stage 1; the orchestrator re-shoots them after revisions. No screenshot is fabricated.

The game uses vanilla JavaScript modules, CSS and original inline SVG. Web Audio instruments remain silent until a user gesture. `world.js` contains browser-independent rules; `render.js` contains presentation; the other modules each handle one clear responsibility. Game source is comfortably below the 160 KiB dossier text limit.

MIT licensed. Copyright (c) 2026 adheyusuf230801-ship-it.
