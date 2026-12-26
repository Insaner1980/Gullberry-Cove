# Balance

## Difficulty

Levels are made from their number and never end. `target` in `src/puzzle/levels.ts` says which share of games a careful player should win. The maker tries several deals and keeps the one closest to it. The same level number and the same fit to the player always give the same pile.

- Every fifth level is hard and every tenth very hard from level 10 on. The level after it is a rest.
- Parcels come from level 8, ropes from 16, the gull from 26, ice from 36, locks from 50 and the tide from 65. A new obstacle comes with parcels only or alone the first time, and one of each lies on top, so the player sees it at once.
- The tide covers the lowest row for 3 moves out of 9. When nothing else can be taken, it falls at once, and ice with nothing left beside it melts by itself. No pile can get stuck because of an obstacle.
- The target falls quickly at first and slowly later. It levels off after about level 80, so late levels stay possible.
- The game fits itself to the player: harder after each win, up to 25 percentage points, and easier after each loss, up to 45. One who wins easily also gets more kinds in a pile. After the second loss the pile is dealt anew.
- Hints fade out. The hand shows every tap in levels 1 and 2. From level 3 three alike wiggle after 7 seconds without a tap, each level one second later, and from level 15 never.
- Putting three back from a full shelf is free the first time in a level up to level 10. After that it costs 5 coins more in each level, up to 100.

Measured with `npm run tune:levels`, 100 games each, on 2026-12-23:

| Level | Wanted | Won by the careful player |
| ---: | ---: | ---: |
| 1 | 100 % | 100 % |
| 5 | 92 % | 95 % |
| 11 | 81 % | 84 % |
| 15, hard | 55 % | 61 % |
| 21 | 59 % | 59 % |
| 25, hard | 37 % | 31 % |
| 31 | 46 % | 40 % |
| 35, hard | 27 % | 31 % |
| 41 | 38 % | 32 % |
| 45, hard | 20 % | 19 % |
| 51 | 33 % | 35 % |
| 55, hard | 16 % | 14 % |
| 61 | 31 % | 36 % |
| 65, hard | 14 % | 18 % |
| 71 | 29 % | 35 % |
| 75, hard | 12 % | 12 % |
| 81 | 28 % | 25 % |
| 85, hard | 12 % | 8 % |

The careful player uses no helpers and no rescue, so a person who uses them wins more often. In this table the levels miss their target by 6 percentage points at most, 3 on average. Others measured on the way missed it by up to 13. These numbers are not from real players.

## Wishes

From level 4 on there is always one wish. The wanted find trades places with the kind that has the most sets in the pile, so the pile keeps its shape, its number of kinds and its difficulty. A wish asks for 2 to 6 sets, which takes about one to three levels. Sets from lost tries count too. It has no end date and can be ignored.

## Coins

| Event | Coins |
| --- | --- |
| A set | 1, times the combo up to 5, times 2 in a hard and 3 in a very hard level |
| The tenth set of a find | 50, once for each find |
| A granted wish | 20, and 10 more for each set asked for |
| A present after five wins | sometimes 30 to 90 |
| Present of the day, from level 4 | 40 to 140 over six days, 300 on the seventh |

| Use | Price |
| --- | --- |
| Undo, shuffle, magnet | 20, 50, 80 |
| Rescue from a full shelf | the first in a level is free up to level 10, then 5 more in each level up to 100. Each further one in the same level costs 100 more |
| Decorations | 120 to 1530 |

Every fifth level gives a present with one of each helper, and the first twenty of those bring an animal. Each also holds a surprise: 30 to 90 coins, two more of one helper, or one of the twelve cheapest decorations not owned yet, about one time in four. The second present always brings a decoration. What is inside follows from the level number, so opening the page again does not change it. A missed day costs nothing. Nothing needs waiting, coins or ads: a level can always be tried again.

In the CrazyGames Full build one optional ad can pay for a rescue that would cost coins.
