# Test record

## 2026-12-25 cleanup and fixes

Windows 11, Node.js 26.15.1. No physical phone was used for this build. The Galaxy A13 results below are from earlier builds. The `reports/run-*.txt` logs date from 2026-12-22.

- Type checking, lint, all 88 unit tests with two workers and content validation passed.
- All 72 Edge tests passed with three workers, including 17 screen sizes. The daily gift updated the balance with both motion settings. With reduced motion the idle foreground canvas had zero clears over 1.2 seconds and the screenshots matched.
- Chrome and WebKit on Windows each passed five focused tests covering reduced motion, two windows, the daily gift in both motion modes and the tide.
- For levels 1–12, 14–16, 19, 20, 23, 26, 30, 36, 45, 50, 61, 65, 70, 100 and 123, the serialized `makeLevel` results matched their pre-change hashes. In a simulated worker test replacing a level 5 preview, the obsolete search sent one task instead of 57. The selected search still sent 54.
- The flower mask matched at all 3,688,960 pixels. In a simulated run without WebGL, four winter cutouts needed one colour map decode. All 13 bitmaps were closed.
- `npm run package` and `npm run verify:release` passed. Both extracted games completed level 1. `npm run play:levels -- 1 1` also passed with a mid-level reload.

One six-level Edge measurement recorded a median reaction of 9 ms and a maximum of 20 ms, with no console errors. The island ran at 57 fps (99th percentile frame 17 ms, maximum 183 ms) and the board at 60 fps (17 ms for both). The old `worst` field represented a percentile. The [new report](../reports/performance.json) records the percentile and maximum separately. One run cannot establish a speed change.

Both ZIPs contain 203 files each, 5,972,920 bytes zipped and 6,079,639 bytes unpacked. Each loaded 1,700,863 bytes before the first move. SHA-256 for both is `dda6b4971e5eb3cfea67f3d45b56b54f590b0d92187bb0ea85ffa63c85849d54`.

## 2026-12-24 build

Tested 2026-12-24 on Windows 11 with Node.js 26.15.1 and Playwright 1.66.1, and on a Samsung Galaxy A13. See [Late levels](#late-levels-on-the-galaxy-a13) for the phone results. Earlier comparisons below that section describe older builds.

Both ZIP files from that build had the same contents and SHA-256 `05b69031459525291ba93db8dbb318388f7e050d87814a29cff575c42829d2ba`. The previous release had SHA-256 `e411aafa37c0080725d8c767b8b735755375c0d31cda8458603a7407fb99780a`.

## Results

| Command | Result |
| --- | --- |
| `npm run typecheck`, `npm run lint` | No errors |
| `npm test` | 82 of 82 passed with two workers, including two new tests for background timing during taps |
| `npm run validate:content` | Complete with 84 finds, 10 places, 10 looks, 20 animals, 10 islanders and 48 decorations |
| `npm run test:e2e`, Edge | 68 of 68 passed with three workers |
| `npm run test:e2e:chrome`, Chrome | 68 of 68 passed with three workers |
| `npm run test:e2e:webkit`, WebKit | 67 passed in 12 batches with two workers. One audio test skipped because WebKit 2413 on Windows has no Web Audio |
| `npm run package`, `npm run verify:release` | Both archives passed, including playing the first level from each extracted archive |
| `npm run measure` | Two runs per build in Edge, no console errors |

## Sizes and speed

The sizes come from the release checks. The other measurements come from `npm run measure` on the computer, alternating old and new. Only the second start in each run uses network and processor throttling. The reaction here is timed from a click in early levels. The phone measurement below starts at pointerdown in late levels.

| Measurement | Previous build | Current build |
| --- | ---: | ---: |
| ZIP file | 5,997,808 bytes | 5,997,941 bytes |
| Unpacked, 203 files | 6,110,158 bytes | 6,110,497 bytes |
| Loaded before the first move | 1,698,163 bytes | 1,698,502 bytes |
| Cold start (ms) | 1350, 718 | 666, 692 |
| Start at 10 Mbit/s, 60 ms latency and fourfold CPU slowdown (ms) | 2159, 2172 | 2181, 2230 |
| Island fps / 99th percentile frame (ms) | 56, 56 / 50, 50 | 56, 56 / 50, 50 |
| Idle level fps / 99th percentile frame (ms) | 60, 60 / 17, 18 | 60, 60 / 18, 18 |
| Median click reaction / slowest click (ms) | 6, 6 / 42, 45 | 5, 7 / 38, 34 |
| JavaScript heap after one / six levels (MB) | 5.4 / 7.3, 5.4 / 7.3 | 5.4 / 7.3, 5.3 / 7.3 |

The heap readings do not include graphics memory. The cold start varied between runs. This change only takes effect after a successful pick.

## Late levels on the Galaxy A13

Samsung Galaxy A13, Android 14, Chrome 159, upright at 384 by 677 CSS pixels over wireless debugging. The reference was the release after the faster level search, backed up before this change. Each level ran old, new, old, new on ports 4197 and 4199. Only these test origins were cleared. Each run used the same cached pile and 20 legal touch inputs with a 40 ms hold and a 150 ms pause after release, plus the time to check the save and locate the next tile. All 480 touches in the tables below reached the intended tile and removed it from the pile.

The rate counts animation frame callbacks during play. It does not measure how many distinct images reached the panel. Delay is the median pointerdown duration reported by Chrome Event Timing at the 16 ms threshold, including input delay, handling and presentation. Three runs reported 19 timings instead of 20. The longest frame is the largest gap between callbacks, which can include a frame already in progress when sampling starts.

### Starting 300 ms after the board is ready

| Level | Old fps | New fps | Old / new median delay (ms) | Old / new longest frame (ms) |
| --- | ---: | ---: | ---: | ---: |
| 36 | 36.4, 36.3 | 34.9, 40.3 | 168, 168 / 192, 160 | 284, 251 / 384, 217 |
| 50 | 39.9, 37.6 | 43.1, 42.9 | 160, 176 / 176, 160 | 401, 334 / 434, 234 |
| 65 | 35.6, 37.0 | 40.7, 39.3 | 200, 184 / 200, 176 | 234, 267 / 301, 317 |
| 123 | 32.0, 32.1 | 38.5, 36.6 | 208, 184 / 160, 176 | 334, 267 / 367, 367 |

The rate improved in seven of eight pairs. The mean rose from 35.9 to 39.5 fps (10%). The mean of the eight run medians fell from 181 to 175 ms. Five delays improved, one tied and two rose. The difference is small and inconsistent. The longest gap grew in six pairs. In level 50 all four longest gaps began before the first tile press was handled. The 50 fps and sub-100 ms targets remain open.

### Starting three seconds after the board is ready

| Level | Old fps | New fps | Old / new median delay (ms) | Old / new longest frame (ms) |
| --- | ---: | ---: | ---: | ---: |
| 36 | 41.2, 40.8 | 42.6, 43.1 | 160, 160 / 152, 144 | 217, 217 / 167, 117 |
| 123 | 37.9, 35.9 | 39.4, 38.7 | 192, 192 / 168, 176 | 150, 134 / 301, 217 |

Both measures improved in all four pairs once the opening had settled. The longest gaps in the new level 123 runs coincided with the existing change of canvas size. The phone reported thermal status 1 after the first level 123 pair. Testing resumed at status 0 after a cooling break. This is a small sample.

### What changed

In a diagnostic run on level 123 the median pointerdown duration was 224 ms and the median handler cost was 12 ms. Temporarily stopping the island loop brought the duration to 160 ms. During actual play the island keeps moving. After a successful pick on a busy screen, routine island updates give the tile priority for the first 50 ms and then use at least 60 ms between background frames until 600 ms after the pick. Repeated taps cannot keep deferring a background already 150 ms old. Camera moves, resizes and newly changed scenery can still paint immediately. The tile animation, artwork, resolution steps, save format and rules are unchanged.

Shortening the entire interval to just the flight was inconsistent. Extending the initial priority to 100 ms did not improve level 123 delay and worsened its longest gaps. Giving the controls separate compositing layers, isolating layout, suppressing the board shadow or disabling tile transitions in diagnostic runs gave no clear advantage. None of those changes shipped.

All 28 reference level hashes matched. Edge compared 28 screenshot pairs at 384 by 677 with a fixed seed and reduced motion. All ten looks, level 123 and the cards after levels 23 and 30 matched byte for byte with WebGL 2 and the still painter. Level 24 differed on the first pass in both painters. In two further runs per build each version produced the same two image hashes per painter. The variation was confined to 1,445 pixels in the bottom helper controls (x 271 to 373, y 615 to 670), at most 9 of 255 per colour channel. These checks cover settled views, not every frame of motion.

No long battery or heat test, physical landscape test, or new phone timings for wins or level generation were included in this round.

## Faster level search on the Galaxy A13

Samsung Galaxy A13, Android 14, Chrome 159, upright at 384 by 677 CSS pixels over wireless debugging. The old build came from the verified backup on port 4197 and the new build ran on port 4199. Each row gives the two runs in order, alternating old, new, old, new. Only the test origins were cleared. A thermal warning paused the tests between runs. This is a small sample.

### From Play to the first move

The phone made the current deal from scratch. The time starts at the press and ends when the board is ready, including the entrance animation. The level had a short head start while the island appeared.

| Level | Old (s) | New (s) | Reduction in mean wait | Longest frame during opening, old / new (ms) |
| --- | ---: | ---: | ---: | ---: |
| 24 | 11.85, 12.24 | 4.67, 4.85 | 60% | 301, 267 / 300, 284 |
| 45 | 12.50, 12.50 | 5.17, 5.06 | 59% | 367, 334 / 451, 551 |
| 61 | 10.85, 11.22 | 4.60, 4.50 | 59% | 384, 301 / 351, 367 |

The shorter wait is the clearest gain. Level 45 still took just over five seconds and its worst frames grew longer. Even with a saved pile, level 24 had a 401 ms gap in the initial profile. There is no reliable improvement in that animation.

### Quick touches

Each run started from the same cached pile with the islanders home and used 20 Chrome touch inputs, with 40 ms down and a 150 ms pause after each release. All 320 taps reached their intended tile. The frame rate is measured with animation frames. Delay is the median Chrome Event Timing duration for pointerdown events reported at the 16 ms threshold. One old level 36 run reported 19 timings for 20 taps.

| Level | Old fps | New fps | Old / new median delay (ms) | Old / new longest frame (ms) |
| --- | ---: | ---: | ---: | ---: |
| 36 | 34.3, 34.1 | 36.2, 38.9 | 176, 216 / 168, 184 | 251, 234 / 267, 284 |
| 50 | 36.2, 42.2 | 36.7, 36.4 | 192, 160 / 184, 192 | 367, 401 / 184, 217 |
| 65 | 36.4, 35.0 | 37.3, 35.5 | 208, 208 / 192, 208 | 317, 300 / 284, 351 |
| 123 | 33.2, 31.2 | 32.8, 33.7 | 216, 216 / 224, 208 | 334, 334 / 200, 334 |

Level 36 improved in both runs. Level 50 had shorter stalls but its second run was slower overall. The changes in 65 and 123 were small. The targets of 50 fps and a median below 100 ms remain open.

### What the separate trials showed

- On the computer, 93% of sampled time in the search was in simulated games. The player now studies the overlaps and kinds once per deal. On the A13 this brought the level 24 wait from 11.49 and 11.58 s to 8.18 and 8.06 s. Three workers brought the next comparison from 8.18 and 8.20 s to 5.00 and 5.07 s. Reusing the ordered list after a pick and avoiding extra scans brought 5.23 and 4.97 s to 4.81 and 4.79 s.
- A foreground request takes priority. The search keeps the original seeds, pile order, stable ties and stopping rule. The 28 reference hashes matched. The actual cached deals for 24, 45 and 61 also matched between builds on the phone.
- The spreading colour now follows the painter's pace, including a final frame at full size. In isolation, level 123 changed from 28.7 and 30.6 fps to 32.3 and 32.8 fps, and from 216 and 216 ms to 184 and 200 ms. The full comparison above showed less of a gain.
- In level 23, adding workers only when Next is requested brought the longest win frame from 300 and 284 ms to 250 and 250 ms. Preparing the two previews before the card appeared reduced the longest frame after the card from 167 and 234 ms to 83 and 84 ms in a separate trial. The whole celebration still stalled for 217 and 250 ms. In the comparison with the original build the longest frame was 200 versus 234 ms, then 584 versus 901 ms with a thermal warning after the pair. That last pair is unreliable. The 100 ms goal was missed. The season name was moved before the preview code after this level 23 measurement to fix a reference on chapter boundaries. The follow-up browser tests cover crossing a season.
- Discarded after paired trials: skipping unchanged tile writes, reusing helper buttons, adding a separate compositing layer for each face, changing when entering tiles are hidden and revealed, animating the outer tile, caching the settled part of the colour mask and pre-promoting the board. None consistently improved the intended result without a downside. Individual local storage writes in the tap profile took 0.1 to 0.4 ms. The save is still written on every move.
- With a fixed random seed and reduced motion in Edge, all 28 old/new screenshot pairs were byte-identical at 384 by 677. Both WebGL 2 and the still painter showed the ten island looks, levels 24 and 123 and the cards after levels 23 and 30. They check settled views, not every frame of the animations. No artwork changed.

## Seasons that the game colours itself

Eight paintings of 4.89 MB were taken out. The game now paints those seasons from the summer painting and one map of 62 kB, see [art-and-audio.md](art-and-audio.md). Both versions were measured in turn on this computer.

| | Before | Now |
| --- | ---: | ---: |
| ZIP file | 10.82 MB | 6.00 MB |
| Files | 210 | 203 |
| Player in level 24 (autumn to winter) on the simulated slow phone, median of five | 2.8 s | 2.3 s |
| Player in level 61 (midsummer night to summer) on the same phone, median of five | 2.6 s | 2.4 s |

- The whole island in all ten-level steps was photographed from both versions in Edge with the same chance. Summer is exactly the same. The eight seasons have a likeness (SSIM) of 0.984 to 0.995. The old files were compressed, so a part of the difference is their own.
- `build_seasons.py` with names still makes the eight old files, byte for byte.
- Without WebGL 2 the seasons are simpler: the summer painting in other tones. That was looked at in Edge with WebGL 2 turned off.
- All ten looks were looked at on a Samsung Galaxy A13 and are right.

## Clean-up of the code

All of `src`, `scripts`, `tests` and the art scripts were gone through for repetition, dead code and wasted work. No picture was changed in this step. Both versions were measured in turn on this computer.

| | Before | Now |
| --- | ---: | ---: |
| Loaded before the first move | 2.71 MB | 1.71 MB |
| New player on the simulated slow phone, median of five | 3.0 s | 2.1 s |
| Player with an island in level 61 on the same phone, median of five | 2.7 s | 2.6 s |
| Making levels 12, 25, 36, 50, 61 and 80, average of three and two runs | 10.8 s | 9.7 s |

- A new player no longer waits for the animals. Nobody lives on the island before the first win, so they are fetched once play can start.
- Canvases keep their memory when the size stays the same, the painting for the two places after a win is unpacked once and let go, and dark copies of the animals go when no dark season is shown.
- 25 levels up to 123, the sounds of all finds and the pictures from `build_art.py sprites`, `build_seasons.py` and `build_life.py` are exactly the same as before.
- Eight screens of levels 5, 45 and 96 in two sizes, taken from both versions, are the same except for things that move.

## Lighter for slow phones

Both versions were measured in turn on this computer, at the size of a phone. The ordinary processor drew the graphics, so that their cost shows. The numbers compare the versions with each other. They do not tell the frame rate of a real phone.

| | Before | Now |
| --- | ---: | ---: |
| Graphics for one frame of the island, three runs | 1385 to 1551 ms | 461 to 922 ms |
| Graphics for one frame in level 61, three runs | 643 to 1060 ms | 318 to 393 ms |
| Opening an island with everything on it, processor slowed four times, median of six | 1.9 s | 0.9 s |
| Opening the first level, processor slowed four times, median of six | 1.4 s | 0.9 s |
| Opening the first level at full speed, median of six | 0.4 s | 0.4 s |

- The painting looks up waves only on water, wind only in leaves, and fog and northern lights only in the looks that have them.
- Nothing is painted behind the box of a level.
- Paintings and animals are unpacked in the background instead of holding up the page.
- A slow device is noticed after 1.5 seconds. Before, it took 90 frames, and a device at 40 to 55 frames per second was never noticed. The animals now give way too, not only the painting.
- Pictures of levels 5 and 96 in three sizes, taken from both versions at the same moment, are the same except for waves. The darkening of covered finds was suspected too, but costs nothing that can be measured.

## What the browser tests cover

- Levels 1 to 4, 10 and 11 (the season changes), 16 (ropes), 26 (the gull), 45 and 123, played with real clicks on the middle of the finds. Each group starts from a prepared save of a player who has lost a few times, so the piles are easier than usual. No one has played all levels in a row.
- Ice (36), locks and key (50) and the tide (65): the explanation, a held find that stays, how it is freed, and the tide after a reload.
- An islander who comes home when a wish is granted, the next wish, its sets that stay counted after a reload, and the moment of a mended find, closed with a key that takes no find by mistake.
- Two places to choose from after a win, a house chosen on the island, dragging that is no tap, and a thing from the shop that is moved by tap, finger and arrow keys, comes back from the sea and stays where it was put after a reload.
- The pointing hand, a full shelf, rescue, a new try with the same pile, hints that stop, all three helpers, the present of the day, the shop, the album.
- Closing and opening the page in the middle of a level.
- A connection that breaks in the middle of a level, through its end and into the next season, and a level whose pictures come late.
- Keyboard only, focus in panels, settings, starting over, reduced motion, no Web Audio, no worker, blocked storage, full storage, damaged save, save from a newer version, two windows, slow loading, turning the screen.
- A level that is still being made says so with a sign.
- Nothing is painted behind the box, and everything again after a win.
- The sea moves, stands still with reduced motion, and comes back after the system has taken the graphics away. Without a graphics processor, or when the moving painting cannot start, the still one is shown. Winter is paler than summer in all of these cases.
- 18 screens at 17 sizes from 320x568 to 1920x1080: nothing cut off or covered, no text below 14 px, no target below 44 px.
- The Full build with a stand-in for the CrazyGames SDK.

Unit tests cover the rules, the obstacles, ten levels up to 512, places, wishes, presents, the save, the sounds, the view of the island, how the painting gives way on slow devices and which finished levels are kept for the next visit.

## Pictures

`docs/evidence` holds 26 screens in three sizes, taken with `npm run evidence`. They use prepared saves.

## On a real phone

2026-12-22, Pixel 9, Android 17, Chrome 159, upright, over wireless debugging with touches from the phone's own input system. This was before the last changes in difficulty and before the new obstacles, finds, looks, islanders, presents, the island that answers taps and the moving painting.

| | Result |
| --- | --- |
| Levels 1 to 4 and 16 | Played to the end, every touch took the right find |
| Level 123 | Played with a full shelf and new tries. The simulated player did not win it |
| Frame rate on the island and at the start of levels 16, 61 and 123 | 60 per second, slowest frame 17 ms |
| From opening the page to the island, files from the computer | 0.5 s |
| Three touches at once, double tap, swipe | All three taken, no zoom, no scrolling |
| Another app and back, loading the page again | Same place in the level, sound stops in the background |
| Settings, finds, shop | Fit the screen, and the phone's back button closes them |
| Errors in the console | None |

2026-12-23, the same Pixel 9 and Chrome 159, with the moving painting, the islanders and the choice of places:

| | Result |
| --- | --- |
| Frame rate on the island in five looks, and in levels 5 and 61 | 60 per second at full sharpness, slowest frame 17 ms. In the first seconds single frames took up to 83 ms |
| From opening the page to the island, files from the computer | 0.7 to 1.0 s |
| Battery current, painting moving or still, twice each | 359 and 346 mA moving, 301 and 370 mA still. No clear difference |
| Battery temperature after about 25 minutes of tests | From 26 to 32 degrees, no thermal warning |
| Dragging the island, tapping the café | Worked |
| Another app and back | The painting goes on |
| Graphics taken away and given back, by a test command | The painting comes back. Until then the sea is one flat colour and the buttons work |
| Level 4 with a finger, thanks of an islander, opening a present | Played, every touch took the right find |
| Errors in the console | None |

This was before the game was made lighter.

## On a slow phone

2026-12-24, Samsung Galaxy A13 (SM-A135F, 3.8 GB of memory), Android 14, Chrome 159, upright, over wireless debugging. "Before" is the version after the clean-up and the new seasons, "Now" the build saved just before the faster search above.

| | Before | Now |
| --- | ---: | ---: |
| Play tapped at once in level 24, when the level is not made yet | 15.1 s without a word | 11.4 s with a sign that says why |
| The same in levels 45 and 61 | not measured | 12.4 and 10.9 s |
| Play tapped in level 45, made during the visit before, one run | made anew every time | 1.7 s |
| Longest halt when level 24 begins | about 1.0 s | 0.3 to 0.4 s |
| Longest halt while level 24 is played, two runs each in turn | 0.94 and 0.87 s | 0.17 and 0.23 s |
| Frame rate while level 24 is played quickly, the same runs | 36 to 38 per second | 42 to 44 per second |
| Starts after which the island stayed less sharp | a third | none of 8 |
| Dots of the painting for each point of the screen after a hard level | 1 to 1.4 | 2, full sharpness |

- The island, the finds, the shop, a level without taps and the return from another app run at 60 frames per second at full sharpness, dragging the island at 59.
- Levels 1 to 3 were played to the end, level 4 to a full shelf, and 18 to 25 finds were taken in each of levels 24, 36, 50, 65 and 123, so ice, locks and the tide have now been seen on a phone. Every touch took the right find. No errors in the console.
- Under quick tapping levels 36, 50, 65 and 123 run at 29 to 36 frames per second, and a tap shows after about 0.2 s (median). That is about the same as before. A win still halts a few times for up to 0.2 s.
- After long tests the phone reported light heat (status 1) and slowed down for a while. The battery went from 88 to 78 % over all tests.

What was changed:

- Test games of the search for a level are 1.5 times faster. 28 levels are exactly the same as before.
- Finished levels are kept in the browser, apart from the save, so the next visit does not make them again.
- The blurred inner shadow of the finds is now made of gradients. In enlarged pictures side by side both look the same.
- The finds fall into the box one layer at a time, so the phone does not have to draw all of them at once.
- The stutter right after loading no longer counts as a slow device, and a hard level no longer takes the sharpness of the island.
- Fewer layers for the graphics card were tried too. That made play three times slower, so `will-change` stays.

## Found and fixed in this round

- After a win on an upright phone the camera still aimed at the narrow gap above the box, so the islander who said thanks was hidden behind the signs. It now uses all the room above the card. Found on the Pixel.
- On a 320 px wide phone the names of places pushed Finds and Shop off the screen, and the coins lay on the season sign.
- The words of a tapped building covered buttons on small screens. They now go below or beside it when there is no room above.
- The first hint could appear while a thing was being moved.
- A wish that was granted when the page was opened again lost its thanks. It now waits for the next win.
- A key that closed the moment of a mended find also took the find that had the focus.
- The thanks of an islander came almost five seconds after the last set. The show before it is now shorter.
- With all islanders at home the first frames of the island halted for up to 67 ms, because thirty pictures were unpacked at once. They are now unpacked before they are drawn.
- On a 320 px wide phone the card after a win was taller than the screen.
- On a 320 px wide phone the Very hard label pushed the coins to a second line, and the finds shrank to 39 px. Everything now stays on one line.
- Some levels from 36 on came out far easier than wanted, because the search could not reach hard enough piles.
- A player found the game a little too easy. The target now falls further, a rescue gets a price, and hints stop from level 15, see [balance.md](balance.md). The search for a pile now also hits its target better: before, some levels came out far easier or harder than wanted.
- The first new try at a level is now the same pile, as intended, unless the page was opened anew in between. It used to be made again, which also took a moment.
- On upright phones the combo sign lay on the finds in the upper left. It is now one line on the edge of the box. Found on the Pixel.
- After a win the button on the card could show the focus ring meant for keys. Found on the Pixel.
- When the local server stopped during play, finds that had not been seen before were blank. A player reported it in level 16. All pictures are now kept in memory, and a level starts only when it has all of its own.
- In late levels on small upright phones the finds shrank to 11 px. The box now takes the room it needs first.
- The mended windmill had no sails. They now turn.
- The Start over button glowed red like a shelf that is almost full.
- The sign on the island named the season that comes as if it were already there.

## Not tested

- Heat and battery over a long time of normal play. The lighter version has not run on the Pixel 9.
- A phone on its side, a tablet, or any phone other than the Pixel 9 and the Galaxy A13. Their sizes and touch were simulated.
- Safari and Firefox. WebKit for Windows is only a stand-in for Safari, and it has no Web Audio, so the sound test is skipped there.
- A late level played to its end on a real phone, and vibration on any phone. Vibration works only in Chrome and other Chromium browsers on Android, and a portal that shows the game inside its own page can block it.
- How long a phone takes to make a late level in the background while the level before is played. Only the wait after an early tap on Play was measured.
- The real CrazyGames portal, its SDK, ads or cloud saves.
- The sounds by ear. On the phone they were seen to play and stop. Only length, loudness and difference were measured.
- Difficulty with real players beyond the first levels. It rests on a simulated careful player, see [balance.md](balance.md).
- Screen readers. Labels and focus were checked by tests only.

## Differences from the brief

The brief describes the first game: 100 sorting crates with repair, reuse and recycle. Its player found that unclear and not exciting, and chose a new core, three of a kind. The island, the finds, the animals, the sounds, the platform adapters and the release rules come from the brief. Crates, materials, projects, machines and daily tasks are gone.
