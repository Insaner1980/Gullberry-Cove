# Gullberry Cove

**Project reference for the browser game**

Package `gullberry-cove` 1.0.0. Updated 27 December 2026 from the local working tree on `codex/gullberry-cove-project-doc`. The base commit is `a30f056`. This reference includes later uncommitted changes and new files. The previous name was Patchwork Island.

A tide has left a pile of everyday objects on the shore of an abandoned island. Pick up exposed objects, called **finds**, and group them in threes on a seven-place shelf. Each set reveals a patch of landscape. Each ordinary win changes one place. Ten wins transform the whole island. Residents move home as their wishes are fulfilled, and the player chooses where to work next.

| Activity | What carries forward |
| --- | --- |
| Island levels | Endless deals, ten places, ten looks, 84 finds and 30 stories for ten islanders, followed by repeatable favours. |
| Collecting and decorating | 20 animals from level progress and three from voyages. The 55 movable decorations comprise 48 regular shop items, one merchant item, three voyage gifts and three award miniatures. |
| Map | Three illustrated island hunts, their story postcards, a photo of the current island and up to nine distinct completed season views. |
| Daily | A separate puzzle for each UTC date, two personal top-ten lists, streaks and six awards. The daily gift uses the local calendar. |
| Island Guide | Skipper explains 28 topics across 12 chapters. Nine topics support free practice on a copy of a suitable board. |

The game is single-player, in English, and runs in the browser in portrait or landscape. The standalone and Basic builds run on a static host with local saves, no account, analytics, advertising or application server. The separate Full build can use a portal SDK. There is no final level, stamina meter, compulsory purchase or countdown to failure. Playing quickly earns more coins. A player can also take time over every move and always retry for free.

## How to use this document

| Task | Start here |
| --- | --- |
| Play, develop or recover a seemingly missing island | [Running the game](#running-the-game) and [Saving and recovery](#saving-and-recovery) |
| Understand the player experience | [Player journey](#player-journey), [Island Guide](#island-guide), [Puzzle rules](#puzzle-rules) and [Rewards and spending](#rewards-and-spending) |
| Check a score, streak, prize or reset time | [Daily challenge and logbook](#daily-challenge-and-logbook) and [Three kinds of presents](#three-kinds-of-presents) |
| Sail, collect beach treasure or save a picture | [Exploring the island](#exploring-the-island) and [Map and postcards](#map-and-postcards) |
| Look up a place, wish, animal, decoration or find | [Island and seasons](#island-and-seasons), [Islanders and wishes](#islanders-and-wishes) and [Collection catalogue](#collection-catalogue) |
| Change how levels are made | [Difficulty and level generation](#difficulty-and-level-generation) |
| Locate code and assets | [Runtime architecture](#runtime-architecture), [Presentation and input](#presentation-and-input) and [Art and audio](#art-and-audio) |
| Extend, test or package the game | [Changing content](#changing-content), [Verification](#verification) and [Builds and distribution](#builds-and-distribution) |
| Decide what still needs checking | [Evidence and open work](#evidence-and-open-work) |

### Which game is current?

The original [design brief](Gullberry-Cove-Codex-Prompt.md) described 100 sorting crates, repair, reuse and recycling. The three-of-a-kind game replaced it on 22 December 2026. The setting, finds and animals carried over. Material sorting, production machines, construction projects and the original daily tasks belong to the retired design.

Preserve the brief and the three root concept images as historical references. The prototype in `archive/` has no runtime role. [Progress](PROGRESS.md) records earlier milestones through 25 December. Use the current source and tests for behaviour, [project instructions](CLAUDE.md) for workflow and [Evidence and open work](#evidence-and-open-work) for the scope of verification. The previous name still matters for save compatibility.

## Running the game

Use Node.js 24.2 or later as specified in the [README](README.md). The scripts run TypeScript directly in Node. The reference installation uses Node.js 26.15.1. Run commands from the directory containing [package.json](package.json).

1. On a fresh checkout run `npm ci` to install the versions in [package-lock.json](package-lock.json).
2. For development run `npm run dev` and open `http://localhost:5178/`. Vite requires that exact port to be free.
3. For a production build run `npm run build:standalone`. Choose a launch method below. Stop a terminal server with Ctrl+C.

| Method | Result |
| --- | --- |
| [Play Gullberry Cove.cmd](Play%20Gullberry%20Cove.cmd) on Windows | Opens `http://localhost:4181/`. Builds only if `dist/standalone/index.html` is missing. Rebuild explicitly after source edits. |
| `npm run play` | Serves the existing standalone build on port 4181, including the local network. Use the printed LAN address on a phone on the same trusted Wi-Fi. |
| `npm run preview` | Serves the existing standalone build at `http://localhost:4173/` for local inspection. |

**Keep the same browser profile, scheme, host and port when returning to an island.** For example, `localhost:4181`, `127.0.0.1:4181` and `localhost:5178` have separate storage. The phone has its own browser data. Before assuming progress was lost, check the exact address used previously. Avoid clearing site data while investigating.

The built game needs HTTP or HTTPS. Opening `index.html` as a local file can block module loading. [The local server](scripts/serve.ts) binds to loopback by default and to all IPv4 interfaces with `--wifi`. Both the launcher and `npm run play` use that option. Anyone who can reach the server can load the game. With `--open`, a busy port makes the launcher open the existing address. Check which build is being served if changes seem to be missing.

## Player journey

1. **First visit.** The loading message reads “Rowing to the island”. A level 1 player goes straight to the Boathouse puzzle. The first pile contains nine tiles in one layer, three kinds and no obstacles. The player starts with zero coins, three Undos, one Magnet and one Shuffle. Helpers appear as their levels unlock.
2. **Learn by playing.** Skipper introduces matching on level 1, covered finds on level 2, gifts on level 3 and the first wish on level 4. Undo, Magnet and Shuffle become available on levels 2, 3 and 4 respectively. Other prompts respond to specific events such as holding a pair.
3. **Play a level.** The header gives the place, level, difficulty where applicable and coin balance. The player can ask Skipper, inspect the current wish, use unlocked helpers or go home. A set clears three shelf positions and reveals part of the selected place. A full shelf leads to [rescue or retry](#helpers-and-rescue). Reloading a full ordinary shelf restores that choice.
4. **Win.** The game records the score, next level, default place, difficulty adjustment, rewards and any fulfilled wish before showing the result. **Skip** shortens the animated celebration. An islander may then give thanks. Every fifth win has a crate to open before choosing the next level. Every tenth win reveals the whole island. Wins 10, 30 and 60 also offer a voyage.
5. **Come home.** Returning players above level 1 start on the island. A saved daily attempt also sends a level 1 player home. The sign shows the incoming season and completed places. **Continue level** shows the remaining sets as soon as the shelf holds a tile or a set has been made. Otherwise **Play level** names the selected place.
6. **Choose another activity.** **Finds** opens the album, **Shop** handles decorations and cottage colours, **Map** opens voyages and photos, and **Daily** opens the logbook. The sliders open Settings. Taking a trip or playing the daily board leaves the ordinary pile in place.

## Island Guide

Skipper is the guide. Pip is the scout in the island stories. The guide still uses internal names such as `pip.ts`, `pip.webp` and `pip:` keys in the save. Select **Ask Skipper** on the board for the current subject, or **Island Guide** on the island or in Settings. **All pages** opens the index. The topic selector changes lessons within a chapter.

| Chapter | Topics |
| --- | --- |
| How to play | Making a set, Your seven spaces, Covered finds, A full shelf |
| Helpers | Undo, Magnet, Shuffle, Presents |
| Obstacles | Parcels, Ropes, A visiting gull, Ice, Locks and keys, The tide |
| Combos & treasures | Combos, Pearl treasure, Golden finds |
| Your island | Your island, Around the shore |
| Islanders | Islanders and wishes |
| Animals & finds | Animals, Making finds new |
| Decorating | Decorating |
| Adventures | Adventures |
| Daily challenge | Daily challenge |
| Records & awards | Records and awards |
| Saving your game | Saving your game, Sound and tips |

**What is this?** overlays labelled buttons on visible controls and tiles. Choosing one opens the corresponding lesson without activating the underlying control. The targets follow layout changes, including rotation. A lesson shows the starting position, an action and the result in words and pictures. The wish lesson can use the current request.

**Try for free** can demonstrate Undo, Magnet, Shuffle and all six obstacles on an active ordinary board. [practice.ts](src/ui/practice.ts) restores a separate pile from the snapshot and draws copies in the dialog. Even a player with no remaining Magnets can try an example. The demonstration spends no coins or helpers and leaves the real shelf and pile intact. If the required situation is absent, the guide offers an illustrated replay. Daily boards use the illustrated examples.

### Automatic tips and timing

- With tips enabled, levels 1 and 2 point to a useful free tile after 450 ms of inactivity. On levels 3–14 a completable set can wiggle after `7 + (level - 3)` seconds. The check repeats, and reduced motion suppresses the wiggle. The daily board uses the level 9 timing of 13 seconds.
- From level 15, the tile animation gives way to a one-time invitation to ask for a free example after 22 seconds of inactivity. Contextual advice can still explain obstacles, a tight shelf, a wish, a rescue or a reward. Opening a sheet suspends the idle hints and pauses the combo window.
- On the island, tips can point to an item, follow it as the camera moves, or open a newly available trip. From level 3 an introductory hand can point to a house after 1.7 seconds if the island has yet to be explored and no other prompt is in the way.
- **Skipper’s automatic tips** starts on. Switching it off leaves manual help available. **Replay tips and keep my progress** enables tips, clears the guide, island and obstacle explanation flags, and opens a tour starting with Making a set. It preserves the player’s boards and purchases.

## Puzzle rules

The model is [Pile](src/puzzle/rules.ts). The screen in [play.ts](src/ui/play.ts) presents the model and handles scoring, sounds, hints and transitions.

- A tile has a stable integer ID equal to its array index, a kind, coordinates `x, y, z` and an optional wrapping. Each tile is two units wide and high. A higher tile covers a lower one when both horizontal coordinate differences are strictly less than two. Even partial overlap counts.
- An **open** tile is still in the pile with nothing above it. A **free** tile is also clear of rope, ice, locks and high water. A rejected pick leaves the pile unchanged and can draw attention to the blocking tiles or explain the obstacle.
- A successful pick moves the tile beside the last matching kind on the shelf. The game tracks pick order separately. A third match removes the whole set immediately. A match in the last available slot can therefore save the attempt.
- A win requires both the pile and the shelf to be empty. The count of sets left is the number of remaining tiles in both locations divided by three. A full shelf after resolution ends ordinary picking.
- The shelf warns when two places remain and escalates at the last place. While the gull is present the usable capacity is six.

### Obstacles

| First level | Mechanic | Rule and exceptions |
| ---: | --- | --- |
| 8 | Parcel | Hides the find until the parcel is open. Uncovering it reveals the face without an extra pick. |
| 16 | Rope | An exposed tied tile is held until a set is finished. The set releases all ropes open at that point. |
| 26 | Gull | Reserves one shelf place. Each set reduces its counter by one. Zero restores the seventh place. |
| 36 | Ice | A set melts ice if any of its tiles came from beside the ice. Each coordinate difference may be up to two, including diagonal contact. Isolated ice also melts once it has no neighbour in the pile or on the shelf. |
| 50 | Locks and key | Taking the golden key opens all locks. Generation excludes locked tiles and anything under them from key positions. If there is no legal key position, the locks are removed. |
| 65 | Tide | Starts at low water. Six picks at low water alternate with three at high water. High water blocks tiles at `y >= maxY - 1`. A countdown shows the next change. |

Ice, locks and tide each debut without the other advanced obstacles. Later combinations follow the [level plan](#size-and-shape). The model removes all three members of a set before checking exposed ropes. A key works as soon as it is picked and also works inside a Magnet set.

If the pile has no free tile, `freeStuck` advances high water to low water where necessary. If the pile is still blocked it unwraps exposed tiles. This check also runs when restoring a blocked pile with shelf room and after returning tiles at high water. It keeps moves available where possible. A full shelf can still end the attempt.

### Helpers and rescue

| Helper | From level | Starting stock | Coin price when empty | Effect |
| --- | ---: | ---: | ---: | --- |
| Undo | 2 | 3 | 20 | Returns the last unmatched pick to its original spot and backs the tide up one step where possible. It cannot undo a cleared set or restore an earlier state of all obstacles. |
| Magnet | 3 | 1 | 80 | Completes the kind with the most shelf tiles, or uses the first free kind if the shelf is empty. Prefers free and higher tiles and can reach buried ones. |
| Shuffle | 4 | 1 | 50 | Permutes the kinds still in the pile. Positions, wrappings and shelf contents stay in place. |

Stock is spent first. Undo requires an unmatched pick. Magnet resolves a full set, including coins, gifts, wish progress and obstacle effects, without ticking the tide once per tile. Shuffle changes pictures on the remaining tiles, so a starred tile keeps its ID but may show a different find. Any helper or rescue marks the attempt as helped, including free uses.

A rescue returns three tiles to the pile, preferring singletons over pairs and the most recent picks within a tie. Its price in coins is

`min(100, max(0, level - 10) × 5) + 100 × previous rescues in this attempt`.

The first rescue costs zero through level 10, five coins at level 11 and 100 from level 30. A second rescue at level 11 costs 105. The paid option appears only when affordable. **Try again for free** resets the attempt, including the rescue count. The optional Full-build ad is described under [Builds and distribution](#builds-and-distribution).

## Rewards and spending

| Event | Result |
| --- | --- |
| Ordinary level set | The base payout is the combo multiplier times the difficulty multiplier. Normal pays 1×, Hard 2× and Very hard 3×. The base ranges from 1 to 15 coins. |
| Starred golden tile | On levels divisible by seven, the set containing tile ID `(level × 37 + 5) mod tileCount` earns 15 extra coins. |
| Set at ×5 | Adds one pearl. The third pearl opens a treasure worth a random 8–16 extra coins and returns the pearl balance to zero. |
| Three gift tiles | Also awards one randomly chosen unlocked helper. Gift sets do not advance a find’s album count. |
| Tenth set of a particular find | Marks it “Good as new”, swaps its album picture and awards 50 coins once. The reveal pauses the combo window. |
| Granted wish | Pays `20 + 10 × requested sets` coins when the wish is settled on a win. |
| Every fifth win | A level present, plus the next animal through win 100. |
| Daily visit from level 4 | A separate present on the island, claimable once per local calendar date. |
| Beach shell or bottle | Five coins once per ordinary level from level 2, collected on the island. |
| Daily challenge | First win for the challenge date pays 50 coins. Replays can improve the score. |
| Awards | Collect a fixed coin sum or a movable miniature once per goal in the logbook. |
| Shop purchase | Deducts the displayed price once, records ownership and starts placement. Moving an owned item costs nothing. |

### What counts toward a score

The first set starts a chain at one. Each set made **less than seven seconds** after the previous one extends the chain and restarts the window. The multiplier stops at five while the longest-chain record keeps growing. A modal sheet pauses the window. Mending a find gives the player a fresh window after the reveal. Leaving and resuming resets the live combo. Unused pearls carry over.

`set coins = min(chain, 5) × difficulty multiplier + star bonus + treasure bonus`

Both bonuses are added after multiplication. For example, a Very hard set at ×5 pays 15 coins. If the same set contains the star and completes a third pearl, it pays **38–46 coins**. The bright star is separate from the softer wish highlight. A beach shell pays coins without adding to the combo pearl balance.

The level result and top-ten entry use `earned`, the sum of set payouts in the winning attempt. Mending, wishes, crates, beach finds, awards and the daily prize go directly to the purse. Helper and rescue costs reduce the purse without reducing the score. Retrying resets the attempt total but keeps credited coins, album counts, helpers already awarded or spent, wish progress and pearls.

### Three kinds of presents

**In the pile.** Levels 1 and 2 have no gift sets. From level 3 normal levels include one gift set, Hard and Very hard levels two. Matching these tiles is part of clearing the board.

**After a win.** [levelPresent](src/save/presents.ts) seeds the roll with `level × 37 + 11`. Each fifth win grants one of each helper plus one of these outcomes.

| Condition, checked in order | Additional contents |
| --- | --- |
| A regular decoration remains and either the roll is below 0.25 or the win is level 10 | One of the twelve cheapest unowned regular shop items, or one of the remaining items if fewer than twelve are left. |
| No decoration was selected and the roll is at least 0.25 but below 0.60 | Two extra copies of one helper. |
| All other cases | 30, 50, 70 or 90 coins. |

The hammock, voyage gifts and award miniatures are outside the crate pool. The game credits the crate before the player opens it. Animal arrivals follow level progress independently.

**On the island.** The player can open a daily present from level 4 when the local calendar date is later than the last claim. The claim is recorded when the crate opens. Missed days never reset the count. The seven-claim cycle repeats, independently of the UTC challenge.

| Claim | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Coins | 40 | 60 | 80 | 100 | 120 | 140 | 300 |
| Extra helpers | None | Undo | None | Magnet | None | Shuffle | One of each |

## Daily challenge and logbook

The trophy labelled **Daily** opens the [Island logbook](src/ui/logbook.ts) on the home screen. A badge counts awards ready to collect. The three pages share one progress record with the island. Neither score list is a public leaderboard.

### Daily board

1. **Choose the date.** [challengeDay](src/save/records.ts) takes the later of today’s UTC date and the stored challenge date. Moving the clock back preserves the later board, best score and prize status. Entering a newer date clears the previous attempt and daily best. The game checks the date on entry, so it can finish an already open board across midnight.
2. **Deal or resume.** [Maker.daily](src/puzzle/maker.ts) uses level 9, `ease = 0` and the date as an integer `YYYYMMDD` in `deals`. The 54 tiles form 18 sets across layers of 20, 16, 12 and 6. The ring plan calls for eight parcels. Compass tiles replace the one gift set. Players with the same date and generator get the same deal, independent of island level, wishes and previous losses.
3. **Score space.** Each set earns `10 × (7 − tiles still on the shelf)` points after removal. Leaving three tiles earns 40 points. Emptying the shelf earns 70. There is no speed bonus. Daily play offers no helpers, rescues, wish fulfilment, mending or pearls. It leaves the island level unchanged.
4. **Leave or lose.** A partial attempt keeps the pile and points in `daily.game`. **Continue challenge** restores it. A fresh untouched board or a full shelf leaves no daily snapshot. A full shelf offers **Try again** and **To my island**. Retrying is free and leaves the island streaks and adaptive difficulty alone.
5. **Win or replay.** The first win for the stored date pays 50 coins and increments `dailyWins`. A higher score replaces that date’s previous entry. The list keeps the ten highest-scoring dates in descending order. **Beat my score** or **Play again** reuses the date’s deal. After a date change the result can offer **Play today’s board**.

### Records and awards

**Records** shows the highest level reached, current and longest win streaks, unassisted wins, best unassisted streak, highest level score, longest combo, treasures, animals, daily wins and ten best completed level scores. **Daily** holds the ten best days. A new level score gets a “New best!” label only when it beats an existing record.

An ordinary win adds one to the current streak. An assisted win resets the unassisted streak, while an unassisted win extends it. Choosing a fresh attempt after an ordinary loss clears both current streaks. Best streaks persist. Treasures count pearl chests, beach pickups and completed voyages. Animal progress counts 20 animals that return as levels are completed and three families that arrive after voyages.

**Awards** puts ready entries first. **Collect** checks the goal again, grants the prize and records its ID. Miniatures appear on the island immediately and can be moved through Shop. Existing levels and voyages count when loading older saves. Scores and streaks that the old save never recorded start at zero.

| Award | Saved ID | Requirement | One-time prize |
| --- | --- | --- | --- |
| Home waters | `ten` | Win 10 levels | Miniature rose cottage |
| Quick hands | `combo` | Chain 5 sets | 30 coins |
| Seven sunrises | `week` | Win 7 daily challenges on distinct dates, with gaps allowed | Miniature lighthouse |
| Plain sailing | `clean` | Win 10 in a row without help | 150 coins |
| Cove keeper | `hundred` | Win 100 levels | 300 coins |
| A full house | `wild` | Welcome all 23 animals, including all three voyages | Miniature observatory |

## Island and seasons

The world is a 1672 × 941 painting. [Places](src/puzzle/levels.ts) use fractional coordinates and a camera size. [Landmarks](src/content/landmarks.ts), people, animals, returned objects and decoration anchors use painting pixels. The 13 interactive landmarks map to ten places. The index is part of saved progress.

| Index | Place | Tap targets | X | Y | Size | Restoration scene |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Boathouse | Boathouse | 0.275 | 0.7 | 0.15 | Rowboat, ripples and a gull |
| 1 | Sauna beach | Sauna, Bathing hut | 0.665 | 0.7 | 0.15 | Saga jumps into the water beside a towel rail |
| 2 | Greenhouse | Greenhouse | 0.18 | 0.45 | 0.14 | A butterfly crosses the new flower baskets |
| 3 | Café | Café | 0.53 | 0.48 | 0.12 | A café sign, Nadia, Magnus and Hilda |
| 4 | Pine camp | Pine camp | 0.27 | 0.25 | 0.15 | Pip, a rising kite and a squirrel |
| 5 | Red cottage | Red cottage | 0.42 | 0.35 | 0.12 | Flower boxes and a swallow |
| 6 | Market | Green cottage | 0.62 | 0.33 | 0.12 | A parasol, open crate and bunting |
| 7 | Workshop | Workshop, Storehouse | 0.79 | 0.45 | 0.15 | Rosa and a turning gear |
| 8 | Windmill | Windmill | 0.5 | 0.13 | 0.13 | Magnus and three swallows |
| 9 | Lighthouse | Lookout, Lighthouse | 0.77 | 0.17 | 0.16 | Gulls and a passing boat with a light |

The first two wins restore the Boathouse and Sauna beach. For level 3 onward, [placeChoices](src/save/places.ts) seeds a selection with `level × 53 + 7` and removes entries from the unfinished list until at most two remain. With one left, the card offers a single next button. On the island, tapping another unfinished landmark can offer **Next level here** until the first set of this attempt has been made. This remains possible with unmatched tiles on the shelf. The place changes the scenery and camera framing. The same puzzle is used for either choice.

`progress.place` is the selected index. `done` holds the places already transformed in the current chapter. The win handler increments the level before calling `finishPlace`. It records the old selection, clears the list on the tenth win and assigns a valid default for the next level before saving. A subsequent explicit choice replaces that default.

[celebration.ts](src/island/celebration.ts) draws the scenes listed above. A chapter finale also combines the harbour boat, café gathering, lighthouse traffic and seasonal lanterns. Figures and props in the show do not grant permanent residents or decorations. Skipping ends the camera travel and effects while preserving the recorded outcome.

### Season order

| Levels | Transformation |
| --- | --- |
| 1–10 | Grey days to Summer |
| 11–20 | Summer to Autumn |
| 21–30 | Autumn to Winter |
| 31–40 | Winter to Northern lights |
| 41–50 | Northern lights to Spring |
| 51–60 | Spring to Midsummer night |
| 61–70 | Midsummer night to Summer |
| 71–80 | Summer to Heather time |
| 81–90 | Heather time to Golden evening |
| 91–100 | Golden evening to Misty morning |
| 101–110 | Misty morning to Autumn, then the nine-look cycle continues |

[seasons.ts](src/content/seasons.ts) calculates the zero-based chapter as `floor((level - 1) / 10)`. Grey days is the initial state only. The ten looks consist of two base paintings and eight colour treatments. The sequence is driven by wins, independent of the real date.

### Exploring the island

| Target or feature | Availability | Effect |
| --- | --- | --- |
| Building | Any chapter | A grey building describes its state. A restored one responds with a sound, light, smoke or movement appropriate to the landmark. The windmill and lighthouse have special responses. |
| Resident or mended object | After the relevant story | A resident recalls the latest thanks. A returned object tells its story. Rosa’s restored radio changes the [music](#sound-model). |
| Beach pickup | Once per current level from level 2 | A bottle on multiples of three, otherwise a shell. Both grant five coins and count as a treasure. The bottle also offers **Open map**. Reloading or retrying the same level cannot grant it twice. |
| Trading boat | Levels 4–5, 11–12, 18–19 and every seven levels thereafter | Tap to open Shop. The sailcloth hammock is offered first for 160 coins until owned. The boat still visits after purchase. |
| Passing whale | Levels divisible by nine | A splash and a brief message. The whale is a visitor outside the 23-animal collection. |
| Cottage colours | Shop after restoring Red cottage in the first chapter, then throughout later chapters | Pick Red, Sea blue or Honey walls, Clay, Slate or Pine roof and Plain or Roses window boxes. The 18 combinations cost nothing. Each choice saves immediately. |
| Owned decoration | After purchase or collection | Tap **Move** or choose the item in Shop. The custom position survives changes of season. |

The beach pickup, boat and whale depend on the number of the level **to play**. Voyage unlocks and returning wildlife instead count **wins already completed**. For example, on level 11 the first voyage is open, two animals have arrived through level presents and the trading boat is in port.

### Map and postcards

**Map** and **Finds → Map and postcards** open the same chart. Each route unlocks independently. The matching chapter result also offers a direct sailing button after its crate opens. In the [untimed hunt](src/ui/voyages.ts), tap **Bottle → Map → Pearl** among six objects. The hat, barrel and watering can are decoys. A wrong pick repeats the current clue. Closing partway through leaves the route open for a fresh hunt.

| Wins | First available at level | Island and ID | Animal at home | Movable gift | Story clue |
| ---: | ---: | --- | --- | --- | --- |
| 10 | 11 | Wild Rose Rock (`rose`) | Otter family | Wild rose arch | A bottle among roses beyond the jetty |
| 30 | 31 | Rainbow Falls (`falls`) | Seal pup | Lantern bridge | A keeper’s lost chart in the spray |
| 60 | 61 | Stargazer Isle (`star`) | White stag | Marble fountain | A lantern and the last pearl beneath the stars |

The third correct pick records the trip and its gift together. The animal then appears at home and in Finds. **Read postcard** reopens the illustration, story and reward summary. It never grants the reward a second time. Voyage animals are additional to the level-based wildlife, even where related species occur in both lists.

**Season postcards** appear for completed looks in first-completion order. Summer first appears after win 10. Summer’s return after win 70 does not create a duplicate. All nine distinct season views are available after win 100. Grey days remains the comparison image.

**My island photo** uses the current blend of restored and unrestored land. A named season postcard uses a complete landscape in that look, populated from the current island. The game renders both offscreen at 1672 × 941 without moving the live camera. The Before/Now slider clips only the preview. Tapping the image hides or restores controls. **Save photo** downloads the whole JPEG at quality 0.94 as `Gullberry-Cove-my-island.jpg` or `Gullberry-Cove-<look>.jpg`. If the grey painting cannot be fetched, the finished photo can still be available without the comparison.

## Islanders and wishes

Starting at level 4 there is one wish at a time. A soft yellow glow marks the requested kind. Tap the portrait to see the request, remaining sets and reward guidance. A wish has no deadline. Ordinary matches count across levels and retries. Reaching the requested count makes the wish ready. Winning the level settles it, even if the last set filled the final mark. The first story brings the islander home. Each completed story places a restored object beside them and adds the thanks to Finds. The separate ten-set album bonus can happen earlier or later.

The numbers in parentheses are **sets**, each requiring three tiles. [people.ts](src/content/people.ts) contains the exact requests, replies and world coordinates.

| Islander | Role | First request | Second request | Third request |
| --- | --- | --- | --- | --- |
| Otto | the boat builder | Brass bell (2) | Glass float (4) | Lifebuoy (4) |
| Saga | the sauna keeper | Plastic basket (2) | Tin pail (4) | Pair of mittens (4) |
| Viola | the gardener | Green watering can (3) | Beach spade (4) | Vase (6) |
| Bruno | the baker | Biscuit tin (4) | Kettle (4) | Teacup (6) |
| Pip | the scout | Birdhouse (4) | Toy boat (4) | Sled (6) |
| Hilda | the knitter | Wooden chair (4) | Sweater (4) | Accordion (6) |
| Nadia | the letter carrier | Jam jar (4) | Postcard (4) | Telephone (6) |
| Rosa | the mechanic | Radio (4) | Desk lamp (4) | Table fan (6) |
| Magnus | the miller | Alarm clock (4) | Scarf (6) | Pinwheel (6) |
| Iris | the lighthouse keeper | Battery (4) | Anchor (6) | Binoculars (6) |

[wishes.ts](src/save/wishes.ts) scans three rounds in roster order, skipping any request whose find has yet to unlock. If no story is currently eligible it picks a repeatable favour using `granted × 71 + 5`. Favours ask for four or six sets of an available find and cycle through eight pairs of lines. They increase `granted` while leaving individual story counts unchanged. A previously saved island that predates wishes can receive its next eligible wish on startup.

Stories also change the island. Viola waters the garden, adds wildflower beds with her second story and flower baskets with her third. Pip brings a visiting swallow. Bruno’s second story adds steam at the café. Rosa’s first story returns the working radio. Hilda’s third unlocks an extra track. [village.ts](src/island/village.ts) draws the additional activity using saved story counts.

## Collection catalogue

### Finds

The album lists the available kinds even when their set count is zero. Its headline counts the unlocked pool. Individual counters record actual matches. A locked card shows the level at which the find becomes available. The first 14 are available at level 1, then one is added on every even level through 140. Each entry has a story, a fact, an individual sound and two pictures. [objects.ts](src/content/objects.ts) holds the text and [learning-sources.md](docs/learning-sources.md) records the sources.

Read **down** each group of columns for the order in `FINDS`. Each level is the earliest availability. Later piles draw a selection from the pool.

| Level | Find | Level | Find | Level | Find |
| --- | --- | --- | --- | --- | --- |
| 1 | Glass bottle | 30 | Drum | 86 | Compass |
| 1 | Wooden chair | 32 | Comb | 88 | Garden rake |
| 1 | Green watering can | 34 | Telephone | 90 | Typewriter |
| 1 | Alarm clock | 36 | Pair of mittens | 92 | Ceramic bowl |
| 1 | Jam jar | 38 | Pinwheel | 94 | Rocking horse |
| 1 | Brass bell | 40 | Desk lamp | 96 | Sail |
| 1 | Radio | 42 | Anchor | 98 | Kitchen scales |
| 1 | Plastic basket | 44 | Teacup | 100 | Lantern globe |
| 1 | Birdhouse | 46 | Sled | 102 | Coffee grinder |
| 1 | Biscuit tin | 48 | Shutter | 104 | Hand-crank generator |
| 1 | Camera | 50 | Accordion | 106 | Sewing machine |
| 1 | Rain barrel | 52 | Apple crate | 108 | Picture frame |
| 1 | Sun hat | 54 | Rubber boots | 110 | Stool |
| 1 | Vase | 56 | Oar | 112 | Drawer |
| 2 | Battery | 58 | Binoculars | 114 | Bicycle |
| 4 | Beach spade | 60 | Plate | 116 | Saucepan |
| 6 | Toy boat | 62 | Suitcase | 118 | Door hinge |
| 8 | Glass float | 64 | Table fan | 120 | Windowpane |
| 10 | Scarf | 66 | Gramophone | 122 | Canvas bag |
| 12 | Plant pot | 68 | Blanket | 124 | Curtain |
| 14 | Tin pail | 70 | Violin | 126 | Cardboard box |
| 16 | Sweater | 72 | Jug | 128 | Map |
| 18 | Kettle | 74 | Spinning top | 130 | Notebook |
| 20 | Teddy bear | 76 | Newspaper | 132 | Paper tube |
| 22 | Umbrella | 78 | Ice skates | 134 | Paper bag |
| 24 | Tile | 80 | Torch | 136 | Storage tub |
| 26 | Lifebuoy | 82 | Cuckoo clock | 138 | Clay pot |
| 28 | Postcard | 84 | Mirror | 140 | Roof tile |

### Returning wildlife

The number present at the start of a level is `floor((level - 1) / 5)`, capped by the 20 entries in [island.ts](src/content/island.ts). For example, the Herring gull arrives with the level 5 present and is on the island at level 6. This resident and the shelf obstacle have distinct roles. The album shows each species’ return story and fact. Movement names below refer to the sprite behaviours.

| After win | Animal | Movement | After win | Animal | Movement |
| --- | --- | --- | --- | --- | --- |
| 5 | Herring gull | hop | 55 | European hare | still |
| 10 | Mallard | swim | 60 | Grey seal | surface |
| 15 | Bumblebee | flutter | 65 | Mute swan | swim |
| 20 | Red admiral | flutter | 70 | Common frog | hop |
| 25 | Red squirrel | hop | 75 | Barn swallow | flutter |
| 30 | Great spotted woodpecker | peek | 80 | Red fox | walk |
| 35 | White wagtail | walk | 85 | Tawny owl | still |
| 40 | Hedgehog | walk | 90 | Eurasian otter | surface |
| 45 | Dragonfly | flutter | 95 | Roe deer | still |
| 50 | Eurasian oystercatcher | walk | 100 | Atlantic puffin | hop |

### Decorations

[TREATS](src/content/seasons.ts) combines 48 regular shop items with seven special items. The regular stock is always listed. Shop also lists owned special items for movement. Only the visiting merchant sells an unowned special item.

| Item | ID in `treats` and `spots` | How to obtain it | Default anchor (x, y) |
| --- | --- | --- | --- |
| Sailcloth hammock | `hammock` | Trading boat, 160 coins | 1015, 689 |
| Wild rose arch | `rose-arch` | Wild Rose Rock | 598, 472 |
| Lantern bridge | `lantern-bridge` | Rainbow Falls | 548, 408 |
| Marble fountain | `fountain` | Stargazer Isle | 827, 555 |
| Miniature rose cottage | `rose` | Home waters | 647, 555 |
| Miniature lighthouse | `falls` | Seven sunrises | 1054, 516 |
| Miniature observatory | `star` | A full house | 856, 238 |

The three miniature IDs also identify routes in `voyages`. Ownership and trip completion are separate. A player can collect the miniature rose cottage before sailing to Wild Rose Rock.

The shop interleaves eight groups, taking the first item from each group, then the second, and so on. Read **down** each column, then move right. For zero-based row `r` and column `c` the price is `120 + 30 × (8c + r)` coins. The first item costs 120 and the last 1,530.

| Round 1 | Round 2 | Round 3 | Round 4 | Round 5 | Round 6 |
| --- | --- | --- | --- | --- | --- |
| Rope coil | Buoy garland | Anchor planter | Dock bench | Model boat | Crate of treasures |
| Herb box | Rain chain | Flower arch | Potting table | Stepping stones | Water pump |
| Log seat | Trail marker | Fern cluster | Carved owl | Mushroom patch | Firewood |
| Café easel | Window basket | Bicycle stand | Market parasol | Book exchange | Cargo tricycle |
| Enamel sign | Gear sculpture | Parts cabinet | Tool wall | Crate trolley | Carpenter’s bench |
| Striped deck chair | Towel rail | Driftwood mobile | Dune grass | Wooden bucket | Beach larder |
| Weather vane | Wildflower bed | Picnic blanket | Stone wall | Wooden kite | Sailmaker’s machine |
| Spyglass | Chart table | Ship bell | Signal pennants | Compass rose | Keeper’s desk |

Unowned items display their price and unaffordable purchases are disabled. Owned items show **Move it**. Every owned item has a default ground anchor. Placement saves a custom anchor in `spots` when it falls inside the `SHORE` polygon, which includes the jetty. Water drops return to the last valid position and show feedback. Dragging an item, tapping a destination or using the arrow keys moves it. **Done** returns to the island view. A cancelled pointer restores the saved position.

## Difficulty and level generation

### What determines a level

[search](src/puzzle/levels.ts) receives `{ level, ease, deals }`. The level controls progression, ease adjusts the plan and target for the player, and deals changes the seed on later retries. The selected place is deliberately absent. An ordinary wish can relabel finds after generation. A resumed level uses the saved pile, including any shuffle. The [daily board](#daily-board) uses a separate date-based order.

Levels 1–9 are normal. From level 10, multiples of ten are Very hard (`storm`), other multiples of five are Hard, and the remaining levels are normal. Levels ending in 1 after level 10 give some relief.

The target is a simulated probability. In the following formulas `n` is the one-based level number.

```text
steady = 0.18 + 0.82 × exp(-max(0, n - 3) / 20)
mood adjustment = 0 for normal, -0.08 for hard, -0.15 for storm
rest adjustment = 0.08 when n > 10 and n mod 10 = 1, otherwise 0
player adjustment = ease when n > 3, otherwise 0
target = clamp(steady + mood adjustment + rest adjustment + player adjustment, 0.12, 1)
```

A clean win lowers `ease` by 0.04. An assisted win lowers it by 0.02. Choosing a retry after losing raises it by 0.08. [adjust](src/save/progress.ts) clamps the result between −0.25 and +0.45. A negative value also allows more kinds in one pile. On the first loss the game reuses the original deal when available. If it has fallen out of memory and cache, it requests deal zero at the current ease. From the second loss onward `deals = losses - 1`. A win clears the loss count.

### Size and shape

The first nine tile totals are 9, 18, 27, 33, 39, 45, 48, 51 and 54. After that the baseline is `57 + 48 × (1 - exp(-(n - 10) / 45))`. Add six tiles for Hard or twelve for Very hard, subtract twelve on relief levels, then round to a multiple of three. The board grows from 3 × 3 to 4 × 3, then 5 × 4 and finally 6 × 5 from level 5. Further growth comes through overlapping layers.

[`planFor`](src/puzzle/levels.ts) produced this sample at `ease = 0`. Kinds are planned ordinary kinds, excluding gifts. The last column shows the target before any simulation. A particular generated pile can be easier or harder.

| Level | Mood | Tiles | Layers | Kinds | Gift sets | Shape | Target |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | normal | 9 | 1 | 3 | 0 | hill | 100.0% |
| 2 | normal | 18 | 2 | 4 | 0 | hill | 100.0% |
| 3 | normal | 27 | 3 | 5 | 1 | hill | 100.0% |
| 4 | normal | 33 | 3 | 6 | 1 | hill | 96.0% |
| 5 | normal | 39 | 3 | 8 | 1 | hill | 92.2% |
| 8 | normal | 51 | 4 | 11 | 1 | twins | 81.9% |
| 10 | storm | 69 | 5 | 14 | 2 | hill | 60.8% |
| 11 | normal | 45 | 3 | 10 | 1 | bands | 81.0% |
| 15 | hard | 69 | 5 | 15 | 2 | twins | 55.0% |
| 16 | normal | 63 | 4 | 14 | 1 | ring | 60.8% |
| 26 | normal | 72 | 5 | 17 | 1 | cross | 44.0% |
| 36 | normal | 78 | 5 | 19 | 1 | twins | 33.7% |
| 50 | storm | 96 | 7 | 23 | 2 | twins | 12.0% |
| 65 | hard | 96 | 7 | 24 | 2 | ring | 13.7% |
| 70 | storm | 105 | 7 | 26 | 2 | hill | 12.0% |
| 100 | storm | 111 | 8 | 28 | 2 | ring | 12.0% |
| 123 | normal | 102 | 7 | 27 | 1 | bands | 18.2% |
| 140 | storm | 114 | 8 | 29 | 2 | hill | 12.0% |

A layer is laid out in mirrored pairs where possible. Odd-numbered layers, counting from zero, use a half-tile offset. Levels 1–5 use hills. From level 6 the shape at `level mod 7` comes from `[hill, twins, ring, hill, bands, cross, wells]`. Selection starts with any newly introduced find, then draws from the unlocked pool while avoiding the groups in `LOOKALIKES`. The generator creates whole triples, varies their separation in a removal order and assigns them to spots.

### Obstacle schedule

For each obstacle, `from` is its first level. Before that level its amount is zero. Its planned amount on eligible levels grows according to

`share = maximum × (0.35 + 0.65 × (1 − exp(−(level − from) / scale)))`.

Round counts to the nearest integer. For parcels, multiply the share by the tile count before rounding. “Hard or higher” includes both Hard and Very hard.

| Mechanic | From | Later levels when eligible | Maximum | Scale |
| --- | ---: | --- | ---: | ---: |
| Parcels | 8 | Before level 16, or not divisible by three, or Hard or higher | 0.40 of tiles | 50 |
| Ropes | 16 | Remainder 0 or 2 on division by three, or Hard or higher | 9 tiles | 40 |
| Gull | 26 | Remainder 2 on division by four, or Very hard | 14 sets to release | 60 |
| Ice | 36 | Divisible by four, or Hard or higher | 9 tiles | 50 |
| Locks | 50 | Remainder 2 on division by three, or Very hard | 7 tiles | 50 |
| Tide | 65 | Remainder 3 on division by five, or Hard or higher | On or off | — |

Each mechanic appears at its own debut. At levels 36, 50 and 65 the new advanced mechanic takes precedence over all earlier advanced mechanics. Parcels follow their own rule. Wrappings are assigned in order of parcels, ropes, ice and locks. Parcels use covered positions. Each other wrapping may use one open position while more than five open positions remain. The rest draw from remaining covered tiles, so actual counts can be lower than the plan. The key prefers a covered, unwrapped position reachable without first removing a lock.

### Choosing a deal

1. Levels 1–3 use spread 6 and a nominal rate of 1 without a simulation search. Later levels search several candidates. The seed is `level × 1009 + deals × 131 + pile × 17`, with pile zero for the introductory deals.
2. Three initial piles each test six spread values between 1 and 220, using a geometric midpoint. Each quick trial runs 14 games. Another 21 piles explore the resulting spread estimates.
3. The 39 quick candidates are ranked by distance from the target and retested in groups of up to nine with 40 games each. Up to four finalists per group get 100 games each, split into 33, 33 and 34. Whole wins are summed before dividing. Quick, closer and finalist simulations start at seeds 1, 1000 and 2000 respectively.
4. A finalist with a win rate of at least 6% and within five percentage points of the target can end the search early. Otherwise the search keeps the closest qualifying result, continuing past the first two groups if necessary to find one. If none qualify it falls back to the highest quick rate. The 6% filter is therefore a selection rule. It cannot guarantee a solution.
5. [withWanted](src/puzzle/levels.ts) favours a high-count ordinary kind for the wish. It preserves fresh finds and relabels any conflicting look-alikes when possible. It leaves the deal alone if it cannot substitute safely. The geometry, obstacle positions and groups of matching IDs must remain equivalent.

The [simulated player](src/puzzle/bot.ts) studies overlaps and kinds once per deal. It considers visible portions, paths to make triples, shelf space, held tiles, high water, ice and keys. The estimates include noise, and the player has a 10% chance of choosing the second plan. It plays without helpers or rescues. [Balance measurements](docs/balance.md) describe this model. They do not measure how many human players win.

### Workers and cache

[Maker](src/puzzle/maker.ts) deduplicates promises by `level/deals/ease`. It starts one worker for previews and can use up to three for a requested level, limited by reported hardware concurrency. The generator yields independent trials. Ordered results preserve tie-breaking even when workers finish out of order. [maker-worker.ts](src/puzzle/maker-worker.ts) returns the win count alone for trials where the caller already has the tiles.

Superseded previews cancel queued work and discard stale results. An active trial can finish. A failed worker is terminated and its task requeued. With no usable worker the same `score` function runs directly. Scripts and tests use synchronous `makeLevel`.

The ready-level cache accepts only entries for the current or next ordinary level on startup. Checks include the key’s level, integer deal and finite ease, valid indexed tiles, the planned tile total, initial gull and tide, whole triples and at least one free pick. Cache loss costs generation time. The daily search shares the worker queue but bypasses the ordinary ready-level cache.

## Saving and recovery

### Storage keys

| Key | Meaning |
| --- | --- |
| `finnvek.gullberryCove.save.v2` | Primary JSON progress record. The internal schema is **version 9**. The suffix of the key is independent of that version. |
| `finnvek.gullberryCove.save.v2.backup` | Best-effort recovery copy. |
| `finnvek.patchworkIsland.save.v2` and its `.backup` | Previous product name. Read during migration when the new primary is absent and there is no usable new backup. |
| `patchwork-island-trial` | Unversioned trial considered only when the new primary is absent, its backup provides no usable or future record and both previous-name keys are absent. |
| `finnvek.gullberryCove.levels.v1` | Replaceable browser cache of prepared levels. This remains local even in the Full build. |

[store.ts](src/save/store.ts) manages reads, writes and conflicts. [progress.ts](src/save/progress.ts) defines the data and normalizes supported earlier records. The platform decides where progress is stored. A standalone save is local to the browser origin and profile. An archive of the game contains no player progress.

### Data dictionary

| Fields | Purpose |
| --- | --- |
| `version`, `revision` | Schema and advancing write counter. Revision is used for conflict detection. |
| `level`, `place`, `done` | One-based level to play, zero-based place index and transformed place indices for this chapter. |
| `coins`, `helpers` | Current purse and counts for `undo`, `magnet` and `shuffle`. |
| `ease`, `losses` | Difficulty adjustment and retries for the current level. |
| `finds` | Completed set counts keyed by find ID. The threshold for restoration is ten. |
| `treats`, `spots` | Owned decoration IDs and optional custom integer positions on dry land. |
| `voyages` | Unique completed route IDs, limited to known islands whose win threshold has been met. |
| `cottage` | Wall and roof indices 0–2 and a `flowers` flag. Defaults are Red, Clay and Plain. |
| `beachLevel`, `pearls` | Current level if its beach prize has been claimed, otherwise zero on load. The combo pearl balance is normalized modulo three. |
| `daily` | `{ day, game, best }` holds one UTC date, its optional level 9 attempt and highest completed score. An invalid date discards this part. |
| `records` | Streaks, counts, high scores and award claims. See the fields below. |
| `wish` | Null or `{ who, find, sets, made, story }`. The last flag distinguishes a story from a favour. |
| `told`, `granted` | Number of completed stories per islander and number of all settled wishes. |
| `seen` | String flags for island and obstacle explanations, plus `pip:` keys for suggestions, invitations and award prompts. |
| `day`, `days` | Last daily claim in local `YYYY-MM-DD` form and cumulative number of claims. |
| `settings` | `muted`, `effects`, `ambience`, `music`, `reduceMotion`, `tips`, `highContrast`, `largeText` and `vibration`. |
| `game` | Null or the active attempt with `level`, `pile`, `sets`, `landed`, `earned`, `rescues` and `helped`. |

Each `Game` stores its initial set count, completed sets, accumulated score, rescue count, assistance flag and a pile snapshot. The pile holds `tiles`, `lying`, `shelf`, `taken`, `gull` and `tide`. Shelf order groups matching kinds. `taken` preserves pick order for Undo. Loading recomputes `sets` and `landed` from the tile counts, including sets removed while the animation was still running. The same `earned` field holds ordinary set coins or daily points. Live combo timing and the selected radio station are transient.

| Fields inside `records` | Meaning |
| --- | --- |
| `streak`, `bestStreak`, `cleanStreak`, `bestClean`, `unassisted` | Current and best ordinary streaks, current and best unassisted streaks, and lifetime unassisted wins. |
| `chain`, `chests`, `dailyWins` | Longest chain including sets beyond ×5, combined beach and pearl treasures, and number of challenge dates won. The displayed treasure count adds completed voyages. |
| `levels` | Up to ten `{ level, coins }` rows for completed levels, sorted by descending payout. |
| `challenges` | Up to ten `{ day, points }` rows with a valid date and positive score, sorted by descending points. A new best replaces the old row for that day. |
| `claimed` | Award IDs already paid, deduplicated on load. Receiving a prompt in `seen` does not count as collecting a prize. |

### Write order and failure behaviour

- The UI requests a save on entering a board and after successful moves, helper use, rescues, changes to settings, purchases, valid placements, cottage edits, place choices, beach pickups, completed trips and award claims. The last set follows a win path. [win.ts](src/ui/win.ts) records the level result, advances progress, clears the attempt, unpacks the present and settles the wish before awaiting the save and presenting results. `dailyWin` similarly records the score, clears only the daily board and credits any first-win prize before the result card.
- Where supported, [main.ts](src/main.ts) uses a Web Lock named after the primary key around the revision check and write. Pending writes can coalesce. If the page closes while waiting for the lock, it leaves a copy under the primary key with a `.pending` suffix. The next launch recovers it under the lock only if the saved revision is unchanged. Browsers without Web Locks call the store directly.
- Before writing and when the page becomes visible again, the store checks for a newer revision, a newer schema or a conflicting equal revision after a local write. A stale window stops writing and offers to reload. Progress is never merged field by field.
- Every tenth ordinary revision attempts to back up the preceding readable primary. The first successful write after loading from Patchwork Island and a confirmed reset instead attempt to back up the newly written record. Older schema conversion by itself does not force an immediate backup. Backup failure leaves the primary save usable. Recovery can lose recent moves.
- Loading tries the current primary, then the current backup if needed. A present but damaged primary prevents fallback to older product names. If the primary is absent and the backup yields nothing, the store tries the previous primary and then its backup, or the trial when neither previous key exists. A readable object is normalized field by field. Invalid JSON, arrays, null and primitive values are rejected as records.
- A future schema in a selected primary or needed backup starts a temporary island with a warning and disables writes. A newer backup is protected from replacement even with a readable current primary. A blocked or failed primary store allows temporary play with a warning. A usable recovery copy produces **Your island was restored**.
- The old unversioned trial counted from zero. Migration accounts for its wins, handles the old top-level mute option, supplies missing tide counters and reconstructs old ordered place progress when needed. Changing the shape requires increasing `VERSION` and retaining old readers.
- Each attempt must match its expected level and have at least one tile still lying. The full tile array must consist of whole triples by length, with index IDs, known kinds or gifts, nonnegative integer coordinates and layer indices below the array length. Remaining IDs must be unique across pile and shelf. The shelf permits six places with a gull or seven without, and cannot contain an already complete set. `taken` must hold the same shelf IDs exactly once. Remaining counts for each kind must form whole triples. A bad attempt can be discarded while keeping valid island progress and the other board.
- **Start over** asks for confirmation. A successful reset keeps settings and revision continuity, clears both boards, records, awards, collections and island progress, writes a fresh primary, attempts a fresh backup and blanks existing legacy keys where possible. It then reloads. Use **Replay tips and keep my progress** to revisit the guide safely.

### Common recovery questions

| Symptom | First check |
| --- | --- |
| An established player sees level 1 | Check the exact browser profile and origin, private browsing, site-data removal and the storage warning. Keep the old origin intact while investigating. |
| A tab says play continued elsewhere | Use the offered reload to read the current save. The stale tab has stopped writing. |
| An older island reappears | Check for the recovery notice. Backups are periodic. |
| A new build seems unchanged | Rebuild the standalone distribution. The Windows launcher reuses a build it finds. |
| The game waits for pictures | Restore access to the host. Missing images retry automatically. A first visit still needs the assets. |
| The level takes time to open | The level search may be running without a prepared deal or worker. The game displays a packing message after 400 ms. |
| The saved challenge seems to have disappeared | Open Daily and compare the UTC date. Only one challenge board is kept. The ordinary board has its own Continue button. |
| The purse and the winning score differ | Compare the [set payout](#what-counts-toward-a-score) with the other credits and spending. |
| A trip is open but its animal is missing | Finish all three clues. A completed route offers **Read postcard**. |

## Runtime architecture

This is a client-side TypeScript application using native DOM elements, CSS, two visible canvases, Web Audio and optional module workers. There is no UI framework or runtime npm library. The project uses ES modules. [tsconfig.json](tsconfig.json) checks strict types, unchecked index access, unused declarations and switch fallthrough, with ES2022 as the TypeScript target, ES2023 and DOM libraries and no emitted files. [Vite](vite.config.ts) produces the browser build targeting ES2023.

### Startup and screen lifetime

1. [index.html](index.html) supplies the English document, viewport, loading status, game root and module entry. [main.ts](src/main.ts) starts fetching shared images, initializes the selected platform and loads progress before applying settings.
2. The game resolves both looks for the chapter, establishes a missing wish and creates the sound system, level maker, canvases and UI. Level 1 can start before the three sprite sheets are ready unless the player already owns decorations. A returning player without a saved ordinary board can start preparing the next deal from home.
3. `goOn` selects an ordinary or daily snapshot or requests the appropriate deal. It applies wish substitutions only to newly generated ordinary boards. It waits for the island and required faces, obstacle art and wish images. The board signals readiness through `aria-busy`. Ordinary play can prepare the next level and a retry in the background. Daily play keeps those choices separate.
4. `goHome` stops board input, restores the completed places, populates the island, offers an eligible daily present and schedules tips. The animation loop calls `scene.frame`, repositions island guidance and updates the rain state. The first storage notice waits for initial setup and any pending write.
5. Opening the first modal sheet pauses the combo clock and idle hints and stops platform gameplay reporting. Closing the last one resumes them if play is active. The visibility handler independently suspends or releases sound and checks for a newer save on return.
6. Screen changes advance a turn counter. The play controller also tracks its round. Async callbacks check these values so a delayed load, effect or ad cannot switch a newer screen back or pay for a stale rescue. A failed boot offers **Try again** to reload.

### Source map

| Responsibility | Files |
| --- | --- |
| Page orchestration, save scheduling, lifecycle, sound, warm-up and navigation | [main.ts](src/main.ts) |
| Tile legality, shelf and snapshots | [rules.ts](src/puzzle/rules.ts) |
| Plans, candidate scoring, simulation and parallel work | [levels.ts](src/puzzle/levels.ts), [bot.ts](src/puzzle/bot.ts), [maker.ts](src/puzzle/maker.ts), [maker-worker.ts](src/puzzle/maker-worker.ts) |
| State normalization, storage and rewards | [progress.ts](src/save/progress.ts), [store.ts](src/save/store.ts), [places.ts](src/save/places.ts), [presents.ts](src/save/presents.ts), [wishes.ts](src/save/wishes.ts) |
| Collections, dialogue, geometry and seasonal cycle | [objects.ts](src/content/objects.ts), [people.ts](src/content/people.ts), [island.ts](src/content/island.ts), [landmarks.ts](src/content/landmarks.ts), [seasons.ts](src/content/seasons.ts) |
| Board and win flow | [play.ts](src/ui/play.ts), [helpers.ts](src/ui/helpers.ts), [guide.ts](src/ui/guide.ts), [win.ts](src/ui/win.ts), [rewards.ts](src/ui/rewards.ts) |
| Skipper, tips, lesson index, practice and layout | [coach.ts](src/ui/coach.ts), [pip.ts](src/ui/pip.ts), [lessons.ts](src/ui/lessons.ts), [handbook.ts](src/ui/handbook.ts), [practice.ts](src/ui/practice.ts), [guide.css](src/ui/guide.css) |
| Logbook, daily scoring, records and award claims | [logbook.ts](src/ui/logbook.ts), [records.ts](src/save/records.ts), [maker.ts](src/puzzle/maker.ts) |
| Sea chart, hunts, cottage choices, prints and comparison slider | [voyages.ts](src/ui/voyages.ts), [photo.ts](src/ui/photo.ts) |
| Home, shop, collection, place previews, wishes and island input | [home.ts](src/ui/home.ts), [places.ts](src/ui/places.ts), [wish.ts](src/ui/wish.ts), [touch.ts](src/ui/touch.ts) |
| Controls, dialogs, icons, accessibility options and vibration | [dom.ts](src/ui/dom.ts), [parts.ts](src/ui/parts.ts), [sheet.ts](src/ui/sheet.ts), [icons.ts](src/ui/icons.ts), [settings.ts](src/ui/settings.ts), [buzz.ts](src/ui/buzz.ts) |
| Style and layout | [tokens.css](src/ui/tokens.css), [base.css](src/ui/base.css), [game.css](src/ui/game.css), [island.css](src/ui/island.css), [rewards.css](src/ui/rewards.css) |
| World, camera, effects and adaptive frame pacing | [scene.ts](src/island/scene.ts), [camera.ts](src/island/camera.ts), [effects.ts](src/island/effects.ts), [pace.ts](src/island/pace.ts) |
| Place celebrations, cottage overlays, village activity and weather | [celebration.ts](src/island/celebration.ts), [village.ts](src/island/village.ts), [sky.ts](src/island/sky.ts) |
| Renderer selection, WebGL utilities, seasonal colours, movement and Canvas 2D | [painter.ts](src/island/painter.ts), [gl.ts](src/island/gl.ts), [dye.ts](src/island/dye.ts), [living.ts](src/island/living.ts), [still.ts](src/island/still.ts) |
| Images, atlas frames and audio | [assets.ts](src/art/assets.ts), [island-sprites.json](src/art/island-sprites.json), [audio.ts](src/audio/audio.ts), [foley.ts](src/audio/foley.ts), [voices.ts](src/audio/voices.ts) |
| Host interface, local adapter, portal adapter and ad completion | [platform.ts](src/platform/platform.ts), [standalone.ts](src/platform/standalone.ts), [crazygames.ts](src/platform/crazygames.ts), [reward.ts](src/platform/reward.ts) |

### Image loading and interrupted connections

`hold` shares in-flight fetches and retains image blobs in memory. `heldUrl` creates an object URL on demand. `loadImage` and `loadUnpacked` decode images and bitmaps. A failed decode discards the associated blob and revokes its object URL so a retry can fetch a fresh copy. The UI uses `picture` and the asset helpers. Shuffle can reuse the retained faces even after the connection drops. Local CSS artwork and the favicon have their own references.

Once play can begin or the player is home, `stockUp` starts a single background pass. It loads the three sheets together, alongside a queue of voyage illustrations, interface art, portraits, original finds, summer and dye plates and restored finds. The CSS and island renderer share the sheet URLs. A failed request goes into the next pass so other pictures can finish. `persist` retries after 1, 2, 4, 8 and then 15 seconds, continuing at the cap. The `pictures-ready` performance mark follows completion of the queue and sheets.

This in-memory store lasts for the open page. An earlier player may still need a connection to load the grey comparison plate, and audio has its own loading policy. A cold offline launch or reload with missing assets is not guaranteed.

## Presentation and input

### Visual language

The interface uses a painted coastal island, timber frames, cream paper, gold action buttons and dark teal text. The palette in [tokens.css](src/ui/tokens.css) includes ink `#193b40`, shell `#fff4dc`, night `#0f3440`, honey `#f2b85b` and alarm red `#e0452c`. Bitter is the display face and Atkinson Hyperlegible Next the reading face. Both are locally served variable fonts.

The default tokens use 1 rem body text, 0.875 rem labels, 1.375 rem headings, 8 px gaps, 12 px edges, 48 px controls and a 160 ms quick transition. The project minimums are 14 CSS px text and 44 CSS px touch targets, including playable finds on small screens. Respect safe-area insets. Avoid decorative dot, bullet and spaced bar separators and coloured strips on card edges.

### Controls and settings

| Action | Input and feedback |
| --- | --- |
| Pick a tile | Primary pointer down with the main button, or a keyboard or assistive click with `detail === 0`. Labels describe covering, wrapping, water, gold or shelf position. A closed parcel hides the item name. The game blurs a focused tile before disabling it on the shelf to preserve Tab navigation in WebKit. |
| Navigate | Tab moves focus, Enter activates a control and Escape closes a modal. Native dialogs constrain focus and restore it to the previous control when available. |
| Explore | Drag to pan. A movement under ten screen pixels is treated as a tap. Tap buildings, people, returned objects, animals or decorations for contextual feedback. |
| Move a decoration | Drag, tap a destination or use arrow keys with Done focused. Each arrow moves the anchor eight painting pixels. |
| Sound | The island’s sliders open Settings. During play a speaker shortcut appears above 420 CSS px in width. Sound starts enabled. Effects default to 80%, Shore to 50% and Music to 45%. Each slider runs from 0 to 100 in steps of five. |
| Animation | **Automatic** follows `prefers-reduced-motion`. **Less motion** and **Full motion** override it. The saved values are `auto`, `on` and `off` respectively, because the flag represents reduced motion. |
| Visibility | High contrast and Larger text start off. Larger text sets the root size to 118.75%. High contrast changes text, paper and rule colours. |
| Vibration | Enabled by default. The switch appears when vibration and coarse pointer capability are detected. Patterns distinguish sets, combos, opening, mending and winning. |
| Help and reset | Settings offers Island Guide, Skipper’s automatic tips, Replay tips and keep my progress, and a separate confirmed Start over action. |

### Painting the island

The rear canvas displays the old and new landscape blended with a growing mask 512 pixels wide. A revealed patch normally grows over 1.1 seconds. The foreground canvas handles moving residents, weather, sparks, sails and effects. The scene retains projected sprite positions for hit testing. The camera converts between painting coordinates, fractional coordinates and screen pixels. In portrait, the painting occupies about 92% of the home screen height, with water beneath the controls. Panning reveals the sides.

The level layout tells the scene which area is visible above or beside the board and which rectangle it can skip behind the box. A 20 px rim allows for rounded corners. Resize observers watch the root, board and shelf. The active place remains the camera target during play. Win cards and the island view change the available space. The result card lets the reward details scroll while keeping the next actions reachable on short screens.

For an ordinary set, [scene.ts](src/island/scene.ts) places each patch on an expanding spiral around the chosen place. The patch radius is half the place size. Winning expands the restored region to 1.25 times that size. The chapter finale covers the island. On return home, the saved list of completed places recreates the mask. Resuming the board adds the patches for completed sets in that attempt.

- **Living landscape.** WebGL 2 animates water, shore foam, leaves, the stream, cloud shadows, fog and northern lights. `life.webp` encodes water in red, leaf movement in green and stream or foam in blue. `MOODS` tunes the appearance. The renderer listens for context loss and restoration, invalidating stale uploads and rebuilding the painting.
- **Season colours.** `dye.webp` guides the seasonal shader. `paintingOf` supplies whole paintings and `partsOf` supplies cut-outs for place choices. The two base plates are grey and summer. The other looks derive from summer. Seasonal painting is queued to share a canvas and limit memory use.
- **Residents and lights.** The foreground adds sails, smoke, windows, lighthouse light, sprites and place celebrations. The neighbours sheet supplies poses for Viola, Hilda, the squirrel and the otters as well as activities such as fishing. Midsummer night and Northern lights use darkened sprites and silhouettes at lit windows. Hit testing continues to use the resident’s original identity.
- **Weather.** The open island can show drifting light, mist, rain, a rainbow, shooting stars and aurora reflections. In Summer, Spring and Misty morning, showers occur between seconds 34 and 43 of an 84-second cycle when there is no celebration. A rainbow can follow until second 57. Autumn and heather have falling leaves, spring has petals, Winter and Northern lights have snow. These effects change no saved score or progress.
- **Fallback and motion.** If WebGL 2 is unavailable or the living renderer cannot initialize, the still painter uses Canvas 2D for the background. If the seasonal shader cannot initialize, simple colour overlays approximate seasons. The foreground is separate. Switching to reduced motion also cancels active scripted animations, completes camera movement, clears transient effects and skips idle drawing where possible.

### Performance constraints

[Pace](src/island/pace.ts) keeps separate histories for the island and puzzle. On entering a puzzle its starting step can inherit a slower island setting. It allows 1,500 ms to settle, observes 1,500 ms windows and treats gaps over 24 ms as slow, excluding pauses over 250 ms. More than one quarter slow frames moves the living scene down a step. It avoids oscillating back and forth. Actual pixel ratios are capped by the device.

| Step | Pixel ratio cap | Painting interval | Foreground interval |
| --- | ---: | --- | --- |
| 1 | 2 | 30 ms | Each eligible frame |
| 2 | 1.4 | 30 ms | 30 ms |
| 3 | 1 | 60 ms | 30 ms |
| 4 | 1 | Static between required updates | 30 ms |

On a busy screen, a successful pick gets priority for the first 50 ms. A background already 150 ms old can still update. Until 600 ms after the pick, routine updates can be spaced 60 ms apart. Adaptive canvas reallocation waits for a 200 ms gap after a pick. The board introduces tiles layer by layer using `to-come` and keeps `will-change: transform` on tiles. Avoid blurred inner shadows there. Measure interaction delay separately from frame rate, especially on late levels.

## Art and audio

### Asset provenance and rebuilding

The [art and audio record](docs/art-and-audio.md) identifies the three concept pictures as ChatGPT artwork and the game illustrations as generated for this project with OpenAI image generation. Raw sources and prompts are kept in [art-src](art-src/). Some source images belong to the older game. The runtime uses [public/art](public/art/). Keep the two island plates registered to the same positions so that restorations and taps align.

| Asset | Use |
| --- | --- |
| `before-hd.webp`, `now-hd.webp` | Abandoned and restored summer plates. |
| `dye.webp`, `life.webp` | Colour and movement maps built from the summer painting. |
| `finds/<id>.webp` and `finds/<id>-after.webp` | 168 find pictures across the two conditions. |
| `island-sprites.webp` and the JSON atlas | Main resident, wildlife and regular decoration frames. |
| `neighbours.webp` | Twelve additional pose crops in [village.ts](src/island/village.ts). |
| `voyage.webp` | Sixteen named frames for animals, boats, beach pickups, special decorations and the chart, mapped in [assets.ts](src/art/assets.ts). |
| `rose.webp`, `falls.webp`, `star.webp` | The three illustrated hunt and story backgrounds. |
| `ui/pip.webp` | Skipper’s guide poses. |
| `ui/captain.webp`, `ui/garlands.webp` | Board frame and four sets of seasonal corner decorations selected by CSS. |
| `people/<id>.webp` | Ten portraits for dialogue, wishes and the album. |
| `sails.webp`, `ui/` and inline vectors | Windmill motion, interface textures, obstacles, crate states, coin and control icons. |

The runtime tree contains **203 WebP files** totalling **7,767,926 bytes**. The map coordinates refer to the 1672 × 941 world even though the HD plates are exported at 2560 pixels wide. Use Python with NumPy, Pillow and opencv-python for the generated artwork steps. Keep raw WebP sources lossless with the original dimensions and transparency. Run only the relevant rebuild steps.

```powershell
python art-src/build_art.py
python art-src/build_seasons.py
python art-src/build_life.py
```

The art builder also accepts `sprites`, `mill` and `plates`. After editing the tower or restored base, run the mill step and refresh the doubled `island-restored-2x.webp` source before the full build. Refresh `island-before-2x.webp` after changing the abandoned plate. Rebuild both maps when the restored HD plate changes. The life map reads landmark geometry to keep buildings still. Named season previews such as `python art-src/build_seasons.py aurora mist` go to `art-src/seasons`. Runtime colours must also be updated in the shader.

[build_art.py](art-src/build_art.py) exports the main sprites, selected interface assets and plates. Its default steps do not regenerate the voyage and neighbour sheets, island hunt backgrounds, Skipper sheet or new frame and garlands. Preserve those runtime files and their crop coordinates when rebuilding the older sheets.

### Sound model

[Sound](src/audio/audio.ts) mixes **18 local MP3 files** in [public/sound](public/sound/) totalling **6,154,214 bytes**, plus synthesized effects, ambience and voices. A pointer or key gesture unlocks the audio device. The game can also run without Web Audio. Player mute and site mute combine. A hidden document and a started ad suspend sound independently. Playback resumes when all suspension reasons have cleared.

| Recordings, without the `.mp3` suffix | Use |
| --- | --- |
| `harbour`, `puzzle` | Default island and ordinary puzzle music. |
| `dance`, `lights`, `winter` | Midsummer night, Northern lights and Winter respectively. The normal chapter celebration uses `dance`. |
| `crossing`, `hilda` | Hard and Very hard levels use `crossing`. Hilda’s third story unlocks `hilda` for the island, celebrations and radio. |
| `cove`, `shore` | Theme cues over a quieter backing track, and a looping shoreline recording mixed with synthesized ambience. |
| `glass`, `wood`, `porcelain`, `ice`, `rope`, `chest`, `splash`, `cheer`, `victory` | Material textures and event cues. A win can use the theme, then the victory sample or a synthesized fallback if needed. |

The island selects music from the chapter’s base look. A normal board uses its incoming look. Hard boards and chapter celebrations have their own priority. Tapping Rosa’s radio cycles through six stations, or seven after Hilda’s last story. A manual station overrides the automatic island choice for that visit. The player’s three volume preferences persist.

A muted start defers clip requests until sound is enabled. The engine requests the theme, shore and samples separately and decodes the chosen backing track on demand. Tracks crossfade, and a late response cannot replace a newer selection. The first unmute or a new track may require a connection. A failed clip request leaves play available.

[foley.ts](src/audio/foley.ts) synthesizes individual find sounds. When enabled, the game prepares missing buffers one at a time at 40 ms intervals. Pickup uses a quieter sound than completing a set. Some finds also mix in glass, wood or porcelain recordings. [voices.ts](src/audio/voices.ts) defines animal and lighthouse calls. Taps and camera visits add local ambience for the pier, garden, pines or village. A compressor follows the master mix. Signal checks alone cannot judge whether every sound suits its object.

## Changing content

Use [the content guide](docs/content.md) and [the validator](scripts/validate-content.ts) together. IDs connect rules, album text, pictures, audio and saves. Keep IDs and persisted place indices stable. A deliberate count change also needs matching validator expectations.

| Change | Files and constraints |
| --- | --- |
| Find | Add the ID to `FINDS` and the definition to `OBJECTS`. Supply a name, a short story, an 8–18 word fact, a source, both images and a foley definition. Check small-size similarity and update `LOOKALIKES` as needed. |
| Animal | Add a wildlife entry with an anchor, size, movement, return story, fact, source, atlas frame and voice. Order controls the win at which it arrives. |
| Decoration | Supply a frame and distinct default dry-land anchor. Regular items use `DECORATIONS` and the interleaved pricing in `SHOP`. Voyage, logbook and merchant items have separate eligibility rules in `seasons.ts` and `home.ts`. Check placement and reload. |
| Voyage | Keep `ISLES`, `VOYAGE_GIFTS`, route IDs, animal anchors, illustration files and frame mappings in sync. Verify the unlock, the three clues, the postcard and one-time grant. |
| Award or daily rule | Keep persistent IDs, `records.ts`, the logbook, helper restrictions and the daily generator consistent. Check replay, date rollover, clock reversal and the ordinary save. |
| Guide topic | Coordinate `LESSONS`, `RESULTS`, `CHAPTERS`, any contextual targets and practice eligibility. Check reading and exiting without changing the board or balance. |
| Recording | Keep the MP3 basename, `RECORDINGS` list, selector and cue references aligned. Check a muted start, unmute, missing audio and release size. |
| Islander | Provide a portrait, sprite, anchor, trade and three stories. Each needs a unique find, set count, returned-object location, request and thanks. Each message has a 100-character limit. |
| Building | Define a hit area, place, lights, optional chimney, known sound and response of at most 60 characters. Keep lights in bounds and at least one building per place. |
| Season | Coordinate `Look`, `LOOK_TEXT`, `YEAR`, shader colours, fallback veils, atmospheric effects, darkness and `MOODS`. Compare full scenes and place previews. |
| Obstacle | Update rules, level planning, simulation, UI state and explanations together. Check debut levels, blocked positions, helper interactions, resuming and difficulty. |
| Save field | Increase `VERSION` when the shape changes, add defaults and migration in `clean`, then test existing, malformed and future records. |

Album facts need an entry in [learning-sources.md](docs/learning-sources.md). Validation checks coverage by ID. It cannot establish the truth of a fact or the quality of an illustration or sound.

## Verification

The [project instructions](CLAUDE.md) specify this sequence. Run it in order because browser builds, packaging and release checks share output paths. Use the npm scripts so the browser pretest builds both required profiles. The default browser is Microsoft Edge.

```powershell
npm run typecheck
npm run lint
npm test
npm run validate:content
npm run test:e2e
npm run package
npm run verify:release
```

| Check | Scope |
| --- | --- |
| TypeScript and ESLint | Strict checks across game, scripts, tests and TypeScript configuration. Lint excludes generated output and art sources. |
| [Unit tests](tests/unit/) | Seven Vitest files cover puzzle rules, generation, workers, island logic, sound, progress, records, storage, platform and rewards. |
| [Content validation](scripts/validate-content.ts) | Counts, IDs, find art, foley, voices, MP3 presence, story and landmark limits, source references, anchors, atlas frames, voyage art, CSS image paths and separators. |
| [Game tests](tests/e2e/play.spec.ts) | Real picks, reloads, helpers, rescue, wish and gift handling, golden sets, pearls, shop, voyages, cottage colours, beach pickups, place selection and obstacles. |
| [Comfort tests](tests/e2e/comfort.spec.ts) | Keyboard, focus, motion, settings, sound, loading, offline play, missing capabilities, storage failures, renamed saves and competing windows. |
| [Guide tests](tests/e2e/guide.spec.ts) | Contextual explanations, live examples, real shelf preservation, rotation, changing prompts, replay settings and the combo clock. |
| [Logbook tests](tests/e2e/logbook.spec.ts) | Same-date replay, independent resume, prize limits, reversed clock, full daily shelf, ordinary streak preservation and movable awards. |
| [Layout tests](tests/e2e/layout.spec.ts) | Geometry, hit testing, font and target sizes, scrolling, overlap, chapter reward rotation and large text on a late board. |
| [Rendering tests](tests/e2e/living.spec.ts) | Water motion, stillness, night shadows, seasonal colours, hidden pixels, graphics loss, full-size prints and skipping a saved celebration. |
| [Portal tests](tests/e2e/portal.spec.ts) | Full profile with a simulated SDK. Covers reporting, a restored full shelf, tab switches, overlapping or late ad callbacks, success and failure. |
| [Release verifier](scripts/verify-release.ts) | Inspects and extracts both ZIPs, serves them under a nested path and plays level 1 in each. |

[Playwright configuration](playwright.config.ts) starts isolated servers at `127.0.0.1:4173` for Standalone and `127.0.0.1:4174` for Full, both under `/games/gullberry-cove/`. It requires free ports. There are separate game and portal projects for each browser. The configured default is six workers. A command-line worker count overrides it. [driver.ts](tests/e2e/driver.ts) monitors page errors, failed loads and unexpected requests with exceptions for intentional failures. [player.ts](scripts/player.ts) contains shared actions and prepared save states.

A browser run replaces `reports/e2e.json` and uses `test-results/`. Packaging rewrites the distribution folders and release archives. Verification writes `reports/release.json`. To preserve existing output, run the sequence in an isolated copy with the same sources, public assets, dependencies, configuration, scripts, tests and learning sources. Keep test contexts away from the player’s port 4181.

The 17 layout viewports in CSS pixels are 320 × 568, 360 × 640, 390 × 844, 412 × 915, 667 × 375, 800 × 450, 821 × 462, 907 × 510, 1077 × 606, 1080 × 607, 1216 × 684, 1280 × 720, 1366 × 768, 1536 × 864, 1920 × 1080, 768 × 1024 and 1024 × 768. Browser simulation covers dimensions and interaction paths. Actual device performance requires a separate measurement.

### Additional commands

| Command | Purpose |
| --- | --- |
| `npm run test:e2e:chrome` | Rebuild and run the game and portal suites in Chrome. |
| `npm run test:e2e:webkit` | Run the WebKit suite with three workers. Install the browser with `npx playwright install webkit` if needed. |
| `npm run tune:levels -- 1 61 10` | Required after difficulty changes. Samples levels 1, 11, 21, 31, 41, 51 and 61. A fourth parameter supplies ease. The report uses a separate 100-game evaluation. |
| `npm run play:levels -- 1 3 1270 633` | Play an inclusive range of levels in a built standalone game, with a reload during the first tested level. Optional following arguments select a port and screenshot folder. |
| `npm run measure` | Measure cold and throttled starts, frame timing, reactions and JavaScript heap over six levels in Edge. Writes `reports/performance.json`. |
| `npm run evidence` | Capture the built standalone screens at 1280 × 720, 390 × 844 and 844 × 390 into [docs/evidence](docs/evidence/). This refreshes tracked images. |

Build standalone first for tools that read `dist/standalone` directly. The existing [evidence gallery](docs/evidence/) contains earlier screenshots. It predates the new guide and logbook. Examples include [the first board](docs/evidence/first-level-phone.jpg), [evening island](docs/evidence/home-evening-desktop.jpg), [collection](docs/evidence/finds-phone.jpg), [shop](docs/evidence/shop-landscape.jpg), [thank-you card](docs/evidence/thanks-phone.jpg) and [level present](docs/evidence/crate-desktop.jpg).

## Builds and distribution

### Toolchain

The lockfile at this snapshot resolves TypeScript 6.0.3, Vite 8.4.5, Vitest 5.1.2, Playwright Test 1.66.1, ESLint 10.17.0, typescript-eslint 8.77.0, Node types 26.6.12, fflate 0.8.4 and both Fontsource packages at 5.3.1. All are declared as development dependencies. Node runs the build and validation tools. Python is used for artwork preparation. The browser test scripts, release verifier, measurement and evidence tools use installed browsers. The static release runs in the browser.

| Build command | Directory | Distribution |
| --- | --- | --- |
| `npm run build:standalone` | `dist/standalone/` | Own site or another static host. Archive `release/Gullberry-Cove-Standalone.zip`. |
| `npm run build:crazygames-basic` | `dist/crazygames-basic/` | Basic Launch. Archive `release/Gullberry-Cove-CrazyGames-Basic.zip`. |
| `npm run build:crazygames-full` | `dist/crazygames-full/` | Separate SDK integration for testing. Excluded from normal packaging. |

Vite selects `#platform` at build time. Standalone and Basic use the local adapter. Only Full selects the CrazyGames adapter. The default mode resolves to standalone. Builds empty their own profile directory, use relative URLs, emit ES module workers and omit source maps, asset inlining and the module-preload polyfill.

[package.ts](scripts/package.ts) builds Standalone and Basic in one Vite run and writes `THIRD-PARTY-NOTICES.txt` with both SIL Open Font License texts to each output folder. It archives the Standalone folder once and writes the same bytes to both distribution names. WebP, PNG and WOFF2 entries are stored directly. Other files, including MP3s, use compression level 9. Entry timestamps are fixed. Serve the extracted contents with `index.html` at the root of the chosen directory, JavaScript MIME types for modules and `audio/mpeg` for MP3s. Nested paths are supported.

The local verifier limits each package to 300 files, 15,000,000 unpacked bytes and 5,000,000 encoded bytes requested before the first playable state. Before extraction it rejects entry names with backslashes, colons, empty path components or traversal segments. It checks the title and notices and rejects development material, source maps, portal code in the local profiles, selected tracking signatures, debugger statements, local machine paths, outside addresses and root-dependent paths. The extracted game is exercised at 907 × 510 under `/portal/game-files/v1/`. The byte count sums encoded bodies of requests started before the first playable mark. It excludes later background requests, including sound unlocked after a gesture. These are project checks. Portal acceptance is a separate decision.

### Full profile integration

Only [crazygames.ts](src/platform/crazygames.ts) loads the external HTML5 SDK v3. Initialization allows six seconds. A late response can still deliver site mute settings but cannot switch the running save store or activate gameplay and ad calls. If portal data is unavailable, the player can retry or play on this device. When both primary saves exist and differ, the player chooses the online or device island for this visit. Each keeps its own backup. An empty portal can import the browser save.

The adapter reports gameplay while the board accepts input and no modal sheet is open. A restored full shelf goes straight to the rescue state. Switching browser tabs changes audio suspension independently of the gameplay interval.

Only an ordinary rescue with a positive coin price and an available reward API can show **Watch an ad and go on**. The player chooses it explicitly. The adapter allows one outstanding request. [reward.ts](src/platform/reward.ts) resolves once, granting the rescue only on the finished callback. The initial timeout is ten seconds and the finish timeout after start is 120 seconds. Errors, exceptions and timeouts decline the reward. A started ad suspends sound. A failed request restores the other choices. A successful current request returns three tiles without deducting coins. It still counts as a rescue and as assistance. Returning to a different round invalidates the old response.

See [portal notes](docs/portal.md) for the historical submission research and [store copy](docs/store-copy.md) for descriptions. Recheck external terms and limits at submission time. The repository records local builds and simulated portal behaviour, with no evidence of approval or a live portal launch.

## Evidence and open work

### Local verification on 27 December 2026

The verification run used an isolated copy of the working tree on Windows with Node.js 26.15.1. The source, public assets, scripts, tests, configuration and learning sources were compared byte for byte with the originals. The project’s existing output directories were left in place. The results here describe that isolated run. In particular, the pre-existing local `reports/e2e.json` records an earlier 106-test run.

| Check | Result |
| --- | --- |
| TypeScript, ESLint and content validation | Passed. The validator counted 84 finds, ten places, ten looks, 20 level-based animals, ten islanders and 55 decorations. |
| Vitest with two workers | 117 passed across seven files. |
| Edge with three workers | 113 passed in about 5 minutes 8 seconds, with zero skipped, flaky or unexpected results. |
| Edge breakdown | 28 comfort, 11 guide, 19 layout, 4 logbook, 35 play, 11 rendering and 5 simulated portal tests. The 19 layout checks include 17 viewport cases. |
| Packaging and release verification | Both ZIPs were rebuilt, extracted, checked and played through level 1 under a nested path. Each matched its pre-existing local release byte for byte. |

| Measurement | Standalone | CrazyGames Basic |
| --- | ---: | ---: |
| ZIP size in bytes | 14,086,705 | 14,086,705 |
| Files | 228 | 228 |
| Unpacked bytes | 14,302,611 | 14,302,611 |
| Encoded bytes before playable | 2,134,726 | 2,134,726 |
| Time to playable in this local run | 1,430 ms | 1,043 ms |

Both ZIPs had SHA-256 `9c05aa3263327f2b5afabdbef6ec87b00dad5e36fa39d608b132382b95bfe321`. The timing figures are single local observations. The packages are identical. The unpacked size leaves **697,389 bytes** below the verifier’s 15,000,000-byte limit. The current 228 entries comprise 203 WebP pictures, 18 MP3s, two fonts, two JavaScript files, one stylesheet, the HTML entry point and the notices.

Local `dist/`, `release/`, `reports/` and test output directories are ignored by Git. The 26 December baseline at `a30f056` had 101 unit tests, 76 Edge tests and 203 files per ZIP. Those figures describe the earlier build.

### Earlier evidence and remaining checks

[The QA history](docs/qa.md) records earlier builds, including different test counts, package sizes and hashes. Use those numbers with their dates. Earlier work covered a Pixel 9 and a Samsung Galaxy A13. The 24 December A13 measurements show late-level responsiveness still needs attention. In a separate USB comparison recorded locally in `reports/galaxy-a13-20261224-1219.md`, settled runs on levels 36, 50, 65 and 123 averaged 41.0 animation callbacks per second and 176 ms across run-median pointer delays. Some early picks took over 800 ms. The project goals of 50 fps and under 100 ms remain open. Animation callbacks, pointer timing and displayed frames measure different things.

The earlier local `reports/player-qa.md` from 27 December records a scripted Chrome playthrough of levels 1–15 before its fixes, 18 focused checks each in Chrome and Windows WebKit, and a short Firefox check of level 1, reload and daily resume. It also records small-screen and audio sampling checks. [Portal notes](docs/portal.md) report a separate 17-test Chrome selection. These runs differ in scope and revision. The isolated run above used Edge only.

| Area | What remains to establish |
| --- | --- |
| Physical devices | Play the current build with sound on Android, finish late levels, check rotation, vibration, longer sessions, heat, battery and background generation. Repeat on a physical tablet. |
| Browsers | Test Safari on Apple hardware and repeat cross-browser coverage for this exact build. Previous targeted Chrome, Firefox and Windows WebKit checks cover only part of the current suite. |
| Accessibility | Check the real screen-reader experience and navigation with assistive tools. Automated label and focus checks cover only part of that experience. |
| Sound and difficulty | Listen to the sounds on a phone and headphones. Gather human feedback on late levels, onboarding, clarity and frustration. |
| Publishing | Check name availability, the applicable generated-art terms and host disclosure requirements. Use the portal preview and quality checks before submission. |
| Full integration | Verify the live SDK, mute changes, ad blocking, a real rewarded interaction and cross-device data behaviour before treating Full as ready for distribution. |

The next manual check in [PROGRESS.md](PROGRESS.md) is an Android play session with sound enabled. Record the device, browser, build, level, orientation, observed problem and how to reproduce it. Preserve the player’s existing island when setting up tests.
