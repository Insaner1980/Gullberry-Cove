# Gullberry Cove

Browser game, TypeScript strict, Vite, no runtime libraries. Three of a kind: a pile of finds, a shelf of seven places, endless levels. It replaced a sorting game on 2026-12-22. The brief `Gullberry-Cove-Codex-Prompt.md` describes that first game. Do not edit it. The first game is in `archive`, which nothing reads.

## Language

The game, code, comments and documents are in English. Talk to the user in Finnish.

## Structure

- `src/main.ts`: connects everything.
- `src/puzzle`: pure rules. `rules.ts` holds the pile, the shelf and the obstacles (parcels, ropes, ice, locks and their key, the gull, the tide). `bot.ts` is a careful player that measures difficulty. It studies overlaps and kinds once per deal. `levels.ts` makes any level from its number, aimed at the win rate of `target`. `search` yields groups of independent trials. `maker.ts` uses up to three instances of `maker-worker.ts` for the requested level and one during play to prepare future levels. It takes answers in request order and keeps finished levels in the browser for the next visit, apart from the save. If workers fail, `Maker` calls `score` directly. Scripts and tests use `makeLevel` for synchronous searches.
- `src/content`: `objects.ts` (finds), `people.ts` (islanders and their stories), `island.ts` (animals, decorations and the edge of dry land), `landmarks.ts` (buildings that answer a tap), `seasons.ts` (looks of the island, presents, prices).
- `src/save`: `progress.ts` is the shape of the save, cleaning of loaded data and the fit of difficulty. `store.ts` writes it, with backup, two windows and full storage. `wishes.ts` decides who asks for what and hands it over, `presents.ts` what a present holds, `places.ts` which place a level changes, what a win offers next and where a thing from the shop stands. All three are pure.
- `src/platform`: adapter chosen at build time through the `#platform` alias in `vite.config.ts`. Only `crazygames.ts` may contain portal code.
- `src/island/scene.ts`: the island on two canvases: looks, camera, windmill sails, animals, people, weather, sparks, and who is under a finger. `load` fetches the paintings and `loadSprites` the animals, which a new player does not wait for. `camera.ts` turns points of the painting into points of the screen and sizes the canvases, `effects.ts` draws lit windows, smoke and the beam of the lighthouse. `dye.ts` paints the eight seasons from the summer painting with WebGL 2 and the map `dye.webp`, or with simple veils of colour without it. `paintingOf` (the whole) and `partsOf` (cut-outs) are the only ways to a painting of the island. `gl.ts` holds what both shaders share. `painter.ts` chooses who draws the painting: `living.ts` (WebGL 2, moves water, leaves, clouds and fog with the map `life.webp`) or `still.ts` (2D, no movement). `pace.ts` lowers the cost of both canvases on slow devices, judged apart for the island and for a level. The shader is the dearest part of the game: look nothing up where it does not show. In a level the scene gets `hidden`, the part behind the box, and paints nothing there.
- `src/ui`: HTML screens. `play.ts` is the level, `win.ts` everything between two levels (thanks, present, next), `home.ts` the island screen, `wish.ts` how a wish looks, `rewards.ts` flying coins, the crate and the moment of a mended find, `touch.ts` fingers on the island (dragging, tapping, moving things), `places.ts` the two places to choose from, `helpers.ts` name and price of the helpers, `buzz.ts` vibration, `settings.ts` settings and help, `parts.ts` small shared parts, `guide.ts` the pointing hand. `tokens.css` holds colours, sizes and timing.
- `src/art/assets.ts`: keeps pictures in memory (`hold`), so play goes on without a connection. `UI_URL` lists the pictures of the interface that the code places. Show pictures only through `picture()` or `loadImage()`, never with a bare address. `stockUp` in `main.ts` fetches the rest in the background.
- `src/audio`: `audio.ts` mixes recordings in `public/sound` with synthesized sounds from `foley.ts` and `voices.ts`. A muted start defers loading recordings until sound is enabled.
- `scripts`: `player.ts` plays the real page with real clicks and is shared by the browser tests and the other scripts. Ready-made saves and steps such as `ALL_TOLD`, `endWith` and `goOn` are there too.
- `art-src`: prompts, raw paintings, `build_art.py`, `build_seasons.py` (the map for the colours of the seasons) and `build_life.py` (what moves in the painting), which write `public/art`.

## Rules

- World coordinates are pixels of the 1672 by 941 painting. Places in `levels.ts` are shares of it.
- Never use the middle dot, bullet or spaced bar as a separator, and never a coloured bar on the left edge of a card. `validate:content` checks the texts.
- Text is at least 14 px and touch targets at least 44 px, also the finds in a late level on a small phone. `tests/e2e/layout.spec.ts` checks 17 sizes.
- Tiles are costly on a slow phone: no blurred inner shadow on them, and a new pile reaches the screen one layer at a time (`to-come`). Keep their `will-change`: without it play was three times slower.
- The game must look right with both painters. Every movement stops when `calm()` is true.
- A win is saved in full before its show begins, so closing the page in between loses nothing.
- The wanted find is swapped into a pile by `withWanted`, which only trades two kinds. It must never change how hard the level is.
- The place of a level is `progress.place`, chosen by the player. Never work it out from the level number, and never let it change how hard the level is.
- Going on must never need waiting, ads or coins: a level can always be tried again.
- Facts shown in the album need an entry in `docs/learning-sources.md`.
- When saved data changes shape, raise `VERSION` in `progress.ts` and let `clean` read the older shape.
- Progress belongs to one address and port. `npm run play` stays on port 4181, where the user has played.
- After a change in difficulty run `npm run tune:levels -- 1 61 10`.

## Before calling a change done

`npm run typecheck`, `npm run lint`, `npm test`, `npm run validate:content`, `npm run test:e2e`, then `npm run package` and `npm run verify:release`. Tests, `package` and `build:standalone` all write or read `dist/standalone`, so run them one after another.
