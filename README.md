# Gullberry Cove

A browser game about finding three of a kind. Take finds from a pile, put three alike on the shelf and watch an abandoned island come back to life, season after season.

Endless levels with adaptive difficulty, 84 finds, 10 islanders with stories, 10 looks of the island, 20 returning animals, three animal rewards on nearby islands and 55 decorations. Open the sea chart after 10, 30 and 60 wins to explore. Each completed trip unlocks a postcard with a short story. Complete sets at x5 to collect pearls. Three pearls open a treasure. English, mouse, touch and keyboard, landscape and portrait. Standalone and Basic run on a static web server without accounts or tracking.

## What you need

- Node.js 24.2 or newer (made and tested with 26.15.1). The scripts are TypeScript files that Node runs directly.
- Microsoft Edge for the default browser tests, level playback, performance measurements, screenshots and release verification. Chrome and WebKit are optional. Install WebKit with `npx playwright install webkit`.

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

Then open http://localhost:4173. If you previously used http://127.0.0.1:4173, keep using that address to see the same save.

The Windows launcher builds only when `dist/standalone/index.html` is missing. Both `preview` and `play` serve the existing build. Run `npm run build:standalone` first on a fresh checkout and after editing the source.

To play on a phone, keep the phone on the same Wi-Fi as the computer and run:

```powershell
npm run play
```

It shows the address to type into the phone's browser. Everyone in that network can open the game while it runs. Ctrl+C stops it.

Opening `index.html` by double-clicking does not work, because browsers block game modules from `file://`. Any small web server is enough.

## How it plays

- Tap a find that nothing lies on. It moves to the shelf. Three of the same leave the shelf together.
- The shelf has seven places. A full shelf loses the level, but three can be put back. The first time in a level is free up to level 10, then it slowly gets a price.
- From level 4, islanders ask for sets of a find. Look for the pale yellow highlight. Complete the wish and win a level to collect the reward. Each islander comes home with their first story. A bright gold tile earns a separate 15-coin bonus when matched.
- The tenth set of a find makes it good as new and gives 50 coins.
- Every fifth win brings a present to open.
- Undo, magnet and shuffle help. They come from presents or cost coins.
- Later levels bring parcels, ropes, a gull that sits on the shelf, ice that melts beside a set, locks with a golden key, and a tide that covers the lowest row.
- Each level changes one place on the island, and ten levels change the season. Starting at level 3, the player can choose between two places when at least two remain.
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
| `npm run package` | Builds Standalone and Basic together and writes both ZIP files in `release` |
| `npm run verify:release` | Unpacks the ZIP files, inspects them and plays them below a nested address |
| `npm run preview` | Serves `dist/standalone` on this computer |
| `npm run play` | Serves `dist/standalone` to phones in the same Wi-Fi too |

Each build empties its own folder in `dist` first, so a clean build needs no extra step. `npm run package` must come before `npm run verify:release`.

### Local Web-check commands

The PowerShell 7 commands on Windows use the shared runner installed at `C:\Dev\Web-check`. Its `Invoke-WebCheck.ps1` loads `tools/web-check.config.psd1` and passes the shared axe-core path to `a11y`. The `lc` command combines the shared ESLint rules with the project's rules. The `sonar` command delegates to the same installation. Other environments can run `npm run lint` with the root ESLint configuration after `npm ci`.

## Hosting

Upload the contents of a ZIP file to any static web host, in any folder. All addresses in the build are relative, so it also works below a path such as `/games/island/`. The server only has to send `.js` files as JavaScript, which every normal host does.

## Island logbook

The gold trophy labelled Daily opens the logbook on the island. Records shows the ten largest payouts from matching sets in a level, along with streaks, combos and collection totals. Awards can be collected once for coins or movable miniatures. Existing levels, animals and voyages count towards awards. Earlier scores and streaks that were never saved start at zero.

The daily challenge has a separate board and save for the current UTC date. Everyone plays the same deal without helpers, rescues or adaptive difficulty. Each set earns 10 points per empty shelf space after the match. The first win each day gives 50 coins. Unlimited free replays can improve that day's personal best. Both score lists are part of the island save. Standalone and Basic keep them in the browser. Full includes them in the portal save when available. There is no public leaderboard.

## Saves

Standalone and Basic save progress in the browser under `finnvek.gullberryCove.save.v2` after every move. Every tenth ordinary save attempts to back up the preceding record. Full uses portal storage when available.

Use the same browser, address and port to keep playing after the rename. Gullberry Cove reads your previous progress and writes it under the new name on the next save.

The game also keeps prepared levels in `finnvek.gullberryCove.levels.v1`. This local cache is separate from your progress. If it is unavailable, the game makes the levels again.

- An unreadable save can be restored from a usable backup. Recent moves may be lost.
- If the save or the backup needed to restore it comes from a newer version, the game warns you and keeps that visit temporary.
- If another window saves first, the outdated window stops saving and offers to reload the latest save. This also applies to settings changes.
- If the browser blocks storage or it is full, the game says so and continues for that visit.
- Clearing site data, or a private window, removes the progress. Settings has a Start over button that keeps the settings.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The page stays empty | Open it through a web server, not from the disk |
| `Port 5178 is already in use` | Another copy of the game is running. Close it first |
| Browser tests cannot find Edge | Install Microsoft Edge, or run the Chrome tests, see `BROWSERS` in `playwright.config.ts` |
| No sound | Tap or press a key to enable audio. Check the sound switch in Settings on the island |

## More

[Content](docs/content.md), [art and audio](docs/art-and-audio.md), [facts and sources](docs/learning-sources.md), [balance](docs/balance.md), [portals](docs/portal.md), [tests](docs/qa.md), [store texts](docs/store-copy.md), [progress](PROGRESS.md). The original brief, [Gullberry-Cove-Codex-Prompt.md](Gullberry-Cove-Codex-Prompt.md), describes the first game, which this one replaced. That game is kept in `archive`.
