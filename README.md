# Gullberry Cove

A browser game about finding three of a kind. Take finds from a pile, put three alike on the shelf and watch an abandoned island come back to life, season after season.

Endless levels that get harder evenly, 84 finds, 10 islanders with stories, 10 looks of the island, 20 animals and 48 decorations. English, mouse, touch and keyboard, landscape and portrait. No account, no server, no tracking.

## What you need

- Node.js 24.2 or newer (made and tested with 26.15.1). The scripts are TypeScript files that Node runs directly.
- Microsoft Edge, only for the browser tests and the picture tool. Chrome and WebKit are optional. WebKit is installed with `npx playwright install webkit`.

## Start the game

On Windows, double-click `Play Gullberry Cove.cmd`. It opens the finished game in the browser at http://localhost:4181. Keep its window open while you play. The first time, run `npm ci` as below.

To work on the game:

```powershell
npm ci
```

```powershell
npm run dev
```

Then open http://localhost:5178. To play the finished build instead:

```powershell
npm run build:standalone
```

```powershell
npm run preview
```

Then open http://127.0.0.1:4173.

To play on a phone, keep the phone in the same Wi-Fi as the computer and run:

```powershell
npm run play
```

It shows the address to type into the phone's browser. Everyone in that network can open the game while it runs. Ctrl+C stops it.

Opening `index.html` by double-clicking does not work, because browsers block game modules from `file://`. Any small web server is enough.

## How it plays

- Tap a find that nothing lies on. It moves to the shelf. Three of the same leave the shelf together.
- The shelf has seven places. A full shelf loses the level, but three can be put back. The first time in a level is free up to level 10, then it slowly gets a price.
- From level 4 on an islander asks for sets of one find. It then turns up in every level on a golden tile. When all sets are found and the level is won, the islander comes home, tells a bit of their story and puts the mended find beside their house.
- The tenth set of a find makes it good as new and gives 50 coins.
- Every fifth win brings a present to open.
- Undo, magnet and shuffle help. They come from presents or cost coins.
- Later levels bring parcels, ropes, a gull that sits on the shelf, ice that melts beside a set, locks with a golden key, and a tide that covers the lowest row.
- Each level changes one place on the island, and ten levels change the season. After a win the player chooses which of two places comes next.
- The painting is alive: waves, wind in the trees, smoke, shadows of clouds, and lamps and the lighthouse at night. It stands still with reduced motion and on devices without a graphics processor.
- On the island everything answers a tap: houses light up, the windmill whirls, the lighthouse sweeps over the sea, animals call and people talk. A house that waits for its turn can be chosen for the next level.
- Things from the shop can be moved anywhere on dry land.
- The game goes on from the same tile after it has been closed.

Keyboard: Tab to move, Enter to choose, Escape to close a panel, arrow keys to move a thing on the island.

## Commands

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript in strict mode |
| `npm run lint` | ESLint |
| `npm test` | Unit tests for rules, levels, saves, sounds, the view of the island and portal adapter |
| `npm run validate:content` | Counts, references, texts and picture files |
| `npm run play:levels` | Plays levels of the finished build with real clicks. After `--`: first level, last level, width, height |
| `npm run tune:levels` | Shows how hard levels are. After `--`: first, last, step |
| `npm run test:e2e` | Builds the game and plays it in Edge, about four minutes |
| `npm run test:e2e:chrome` | Rebuild and run the same tests in Chrome |
| `npm run test:e2e:webkit` | Rebuild and run the same tests in WebKit, slower than Edge |
| `npm run measure` | Start time, frame rate, reaction time and memory |
| `npm run evidence` | Takes the pictures in `docs/evidence` |
| `npm run build:standalone` | Build in `dist/standalone` |
| `npm run build:crazygames-basic` | Build in `dist/crazygames-basic` |
| `npm run build:crazygames-full` | Build in `dist/crazygames-full`, see [docs/portal.md](docs/portal.md) |
| `npm run package` | Builds both releases and writes the two ZIP files in `release` |
| `npm run verify:release` | Unpacks the ZIP files, inspects them and plays them below a nested address |
| `npm run preview` | Serves `dist/standalone` on this computer |
| `npm run play` | Serves `dist/standalone` to phones in the same Wi-Fi too |

Each build empties its own folder in `dist` first, so a clean build needs no extra step. `npm run package` must come before `npm run verify:release`.

## Hosting

Upload the contents of a ZIP file to any static web host, in any folder. All addresses in the build are relative, so it also works below a path such as `/games/island/`. The server only has to send `.js` files as JavaScript, which every normal host does.

## Saves

Progress is stored in the browser's local storage, under `finnvek.gullberryCove.save.v2`, after every move. A backup copy is kept beside it.

Use the same browser, address and port to keep playing after the rename. Gullberry Cove reads your previous progress and writes it under the new name on the next save.

The game also keeps prepared levels in `finnvek.gullberryCove.levels.v1`. This local cache is separate from your progress. If it is unavailable, the game makes the levels again.

- A damaged save is replaced by the backup.
- A save made by a newer version is never overwritten.
- With two windows open, the one that has gone further wins.
- If the browser blocks storage or it is full, the game says so and continues for that visit.
- Clearing site data, or a private window, removes the progress. Settings has a Start over button that keeps the settings.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The page stays empty | Open it through a web server, not from the disk |
| `Port 5178 is already in use` | Another copy of the game is running. Close it first |
| Browser tests cannot find Edge | Install Microsoft Edge, or run the Chrome tests, see `BROWSERS` in `playwright.config.ts` |
| No sound | Browsers allow sound only after the first tap. Check the sound button too |

## More

[Content](docs/content.md), [art and audio](docs/art-and-audio.md), [facts and sources](docs/learning-sources.md), [balance](docs/balance.md), [portals](docs/portal.md), [tests](docs/qa.md), [store texts](docs/store-copy.md), [progress](PROGRESS.md). The original brief, [Gullberry-Cove-Codex-Prompt.md](Gullberry-Cove-Codex-Prompt.md), describes the first game, which this one replaced. That game is kept in `archive`.
