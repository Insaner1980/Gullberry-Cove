# Progress

2026-12-22: the three of a kind game replaced the sorting game. It is finished, tested on this computer and on a Pixel 9, and packed in `release`. Test results are in [docs/qa.md](docs/qa.md). The first game is in `archive/old-game-2026-12-22.zip`.

2026-12-23: added ice, locks and the tide, 24 finds, 8 animals, 8 decorations and 4 looks. Tested on this computer only, and packed in `release`.

Later on 2026-12-23: added ten islanders who ask for finds, the moment of a mended find, presents that are opened by hand, flying coins, vibration and a finale. Tested on this computer only, and packed in `release`.

Last on 2026-12-23: the player chooses which place comes next and where things from the shop stand, and the island answers taps. Tested on this computer only, and packed in `release`.

After that on the same day: the painting moves (waves, trees, smoke, shadows of clouds, fog, northern lights and lamps at night), and the island fills an upright screen. Tested on this computer and on a Pixel 9, and packed in `release`.

2026-12-25: fixed the daily present balance with reduced motion, kept saving when only the backup fails, and cut redundant work in level preparation, painting and tile updates. Rebuilt and verified both release packages on Windows. See the [test record](docs/qa.md).

## Next action

Play it by hand on an Android phone with the sound on: `npm run play`, then open the address it shows. Note anything unclear, too easy, too hard or too loud.

After that:

1. Have someone with an iPhone, iPad or Mac try Safari.
2. Check the name and the image terms, see [docs/portal.md](docs/portal.md).
3. Upload `release/Gullberry-Cove-CrazyGames-Basic.zip` to the CrazyGames developer portal and use their preview.

## Known risks

- Earlier builds ran on a Pixel 9 and a Samsung Galaxy A13. See the [Galaxy A13 measurements](docs/qa.md#late-levels-on-the-galaxy-a13) from 2026-12-24. The 2026-12-25 changes still need a phone check.
- Difficulty comes from simulation. Single levels can be clearly easier or harder than their neighbours.
- Portals may question generated art.
- The sounds of the finds were checked by measuring only.
- Safari itself has never run the game.
