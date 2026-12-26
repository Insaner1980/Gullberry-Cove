# Gullberry Cove | Implementation prompt for Codex

## 1. Your assignment

Build the actual playable HTML5 game **Gullberry Cove** in this repository. Take ownership of game design, engineering, original game art, sound, balancing, testing and release packaging. Work in English. This document is the implementation brief. Reading it, producing a plan or generating scaffolding is only the beginning. Continue through a complete working build, run it, play it, inspect screenshots, fix defects, verify the release archive and report evidence.

**Tagline**  
Build something beautiful from what was left behind.

**The promise to the player**  
That battered green watering can you uncover in the first crate will still be there hours later, hanging on a hook in the greenhouse. Tap it and see how it got there. Give every recovered object a future and turn an abandoned island into a place worth revisiting.

Make a calm, beautiful, one-finger sorting puzzle with a persistent island restoration and light automation game around it. The educational subject is what happens to things after their first use. Teach through decisions with visible consequences, a few words at a time. The audience includes casual adults, families and curious players of different reading abilities. The game's public title is always exactly “Gullberry Cove”. Use the tagline sparingly in store copy.

### Working agreement

1. Read applicable repository instructions, inspect the working tree, existing scripts, assets, licenses and dependencies. Preserve unrelated work. If the repository holds a different game, create a separate `gullberry-cove/` project instead of changing that game. If it is empty, initialize here. Keep this brief intact.
2. Use a zero-cost, maintainable stack. Prefer TypeScript in strict mode, Vite with relative asset paths, Canvas 2D for the world, original SVG illustrations, and semantic HTML/CSS for controls and the puzzle. Prefer the existing equivalent stack where appropriate. No accounts, backend, paid assets, runtime AI, subscriptions, trackers, secrets or online content generation.
3. Keep the standalone game independent of portals. Primary release target is CrazyGames Basic Launch. Provide a separate configurable integration path for a later CrazyGames Full Launch. Do not publish, upload, sign agreements, create accounts, contact anyone or activate live ads.
4. Make routine implementation choices yourself. Treat the exact balance, example copy and visual measurements as testable starting values. Preserve the core interaction, scope and design direction. Record significant deviations, reasons and test evidence. Follow real platform rules over stale implementation details.
5. Work in vertical slices. Keep a short `PROGRESS.md` with verified milestones, exact next action and known risks so another session can resume without guessing. Keep going after the first slice. If limited by an actual blocker, leave the strongest runnable version, list missing scope accurately and continue independent tasks.
6. All shipped art, audio and names of in-world characters must be original or appropriately licensed. Keep source art editable. Do not borrow another game's board, identity, distinctive logo, interface, music or characters. In particular avoid quilt lettering, button currency, fabric swatches and visual associations with the existing Patchwork board game.

### Release scope for version 1

| Content | Required result |
| --- | --- |
| Island | 1 continuous illustrated island with 8 connected regions |
| Puzzles | 100 distinct, authored or curated, deterministic, solver-verified levels |
| Objects | 60 recognizable object identities with distinct silhouettes and 60 journal entries |
| Resources | 8 materials, plus optional coins and seedlings |
| Structures | 15 unique restoration projects with visible before, work-in-progress and restored states |
| Automation | 8 functional machines with visible jobs and upgrades |
| Wildlife | 12 identifiable species, each with a return condition and a field note |
| Decoration | 40 distinct, placeable, movable and removable objects |
| Daily tasks | 3 achievable, optional tasks per local calendar day |
| Replay | Level selection, optional mastery, completed island free play and before/after view |
| Interface | English, mouse, touch, keyboard, responsive landscape and portrait |
| Output | Standalone build, CrazyGames Basic ZIP, source, tests and maintenance documentation |

Treat further islands, seasonal content, multiplayer and remote leaderboards as out of scope. Keep content keyed by island ID so another island could be added later. Ship no empty “coming soon” destinations.

## 2. Make the first minute memorable

Open on the harbor itself. A faded red boathouse leans over a jetty with a missing plank. A gull watches a crate. A pale path leads up to a dark lighthouse. Leave at least one patch of lush vegetation intact so the player knows what can return. The title is painted on a small timber sign in the scene. No blocking studio logo, account prompt, consent theater, dashboard, map tour or long text introduction.

- On a new save, make the first sorting action directly available. A shallow crate slides into view against the harbor. A small note reads “Find the green watering can.” Let a click, tap or keyboard selection start play. Follow whichever object the player selects first and move the can prompt aside if necessary. A sound toggle is always reachable. The first gesture may unlock audio.
- L1 shows three exposed objects with distinct conditions. Selecting the can reveals its bent handle and “The handle is loose. The can still holds water.” The repair station shows a spanner and its name. The player chooses Repair. Show the handle settle into place with a soft metal sound. The can becomes the first entry in the island's illustrated journal.
- After three successful deliveries, show the repaired can in the scene and a short view of the broken pier. “Use the reclaimed boards to mend the pier.” Make the illuminated construction spot selectable in one action. Provide an equally clear keyboard action. No forced visit to an inventory.
- The plank slots into place, a mooring rope tightens, the gull steps onto the post and the first scrap of shore becomes green. This is the first payoff. Aim for 20 to 45 seconds on a first play, with no deadline. Put “Open next crate” immediately within reach.
- When the greenhouse opens later, move this same can from the pier to the greenhouse hook. Keep its scratched green paint, repaired handle and little brass rivet. Its journal entry gains a second illustration and a “Find on island” action.
- By the end of L3, players understand stacks, an open job, the waiting shelf, undo and the connection between recovered objects and the world. Teach a new rule by arranging the next board so the player uses it. Turn off prompts after success. Allow replay of instructions from Help.

The repeating rhythm is to uncover objects, inspect their condition, route them through limited work orders, collect materials, choose a project or improvement, and see the island change. Keep later sessions easy to resume with a clearly visible next crate, latest project and optionally one compact production summary.

## 3. The sorting puzzle, specified precisely

### Board and jobs

Use three large, always recognizable destinations. **Repair** restores an object to its original use. **Reuse** gives a sound object another use. **Recycle** sends appropriate materials to a recovery service. Recycle includes a clearly identified specialist collection lane for items such as batteries and electronics. No player ever processes hazardous objects by hand. Display different symbols, labels, silhouettes and textures for each route. Use an illustrated spanner, an open planter and a collection crate. Nothing depends on color alone.

Each level supplies ordered stacks of physical object instances, a small number of empty waiting spaces and a visible sequence of work orders. One instance can be delivered once. Each order has a route, a positive remaining count and optionally a category or exact instance condition. For the introductory demonstration in L1, all three single-item orders are open. Use one or two active orders for the next lessons and up to three later. Show the next two queued orders and let players inspect the whole queue and all buried items for free. This makes planning possible. Keep inactive stations visible with a quiet “Later” sign if space permits.

An order such as “Repair 2” takes any two repairable objects. A later order such as “Reuse 1 wooden item” also checks the material tag. Specialist repair uses the Repair destination with a trained workshop badge. A specialist order explicitly shows the matching collection icon. A closed order is immediately replaced from the shared queue in the same physical slot. Other active orders keep their progress. The order list, stacks, accepted routes and rewards are fixed for the current attempt. Never secretly change a puzzle after a player acts.

### Actions and transitions

1. A player selects the exposed top item of any nonempty stack or an occupied waiting space. Tapping a buried object previews the stack in order without moving it. The selected object gets a strong outline, short name, condition clue and a clear cancel affordance.
2. A second tap chooses an open order or empty shelf space. Support direct drag as an optional equivalent. If two orders accept the same item, let the player choose which one gets it. A destination is valid only if its specific job accepts this instance and its condition permits that route. Distinguish “That job comes later” from “This needs specialist collection.” Never silently classify the object for the player in the default mode.
3. A valid delivery removes the item, consumes one unit on the chosen order, records the chosen future of the item and advances any finished job. Expose the next object underneath immediately. A shelf move removes a stack top and stores it intact. A shelf item can only go to an accepting job. No shelf rearranging, stacking back onto piles or discarding. Allow parking an otherwise deliverable item when that is a legal strategic choice.
4. An invalid drop returns to its origin with a quiet explanation, no move cost and no lost item. Selection, inspection, cancel and invalid actions do not affect history. Drag previews must never mutate authoritative state. Handle pointer cancellation, double taps, scrolling and resize during a gesture.
5. Win when every instance has been delivered, every shelf space is empty and no orders remain. The sum of all order counts must equal the instance count. Check both sides at load and on transitions. A mismatch is a content bug, never a player's failure.
6. If the player has no legal action, offer “Go back one move”, “Show a way out” and “Restart crate”. If a still-playable position is proven unwinnable, offer a quiet optional rewind to the latest solvable prefix. A solver timeout means unknown, never impossible. No lives, fail screen, countdown, loss of materials or forced ad.
7. Keep unlimited free undo through the current uncommitted puzzle, including shelf use, order replacement, route choices and story events. Free restart restores the exact initial board. A completed puzzle becomes a single committed result. Replay cannot rewrite first-clear history.
8. Hints work from the current position. First provide a plain clue, then highlight one solver-proven move on request. Example “Make room for the chair by parking the bottle.” Offer free guided moves for every level. No auto-play unless deliberately requested as individual steps. No action is time-sensitive.

### Four fixtures to implement as regression tests

Use these exact setups for the opening three levels and a later branching test. Lists are top first. A slash separates stacks. Letters R, U and C mean Repair, Reuse and Recycle. Numbers are required item counts. The words “then queue” separate open jobs from waiting jobs. Assign explicit instance IDs. Here “box” is a clean, flattened carton for paper recovery, “bottle” is an intact vase candidate and “chair” has a loose joint.

| Level | Stacks | Jobs | Shelf | One valid solution |
| --- | --- | --- | --- | --- |
| 1 | can / bottle / box | R1, U1, C1 | 0 | Repair can, reuse bottle, recycle box. Other valid orders also work. |
| 2 | chair, box / bottle, can | R1, U1 then queue C1, R1 | 0 | Chair to R, box to C, bottle to U, can to R. |
| 3 | bottle, chair / box, can | R2 then queue U1, C1 | 2 | Park bottle, repair chair, park box, repair can, reuse bottle, recycle box. |
| Branch test | jar, chair / bottle, box | R1, U1 then queue C2 | 1 | A clean jar can be U or C. Put bottle into U, park jar, repair chair, send box and jar to C. |

In the branch test, using the jar for U consumes the only reuse slot and leaves a reuse-only bottle. Verify the solver identifies the lost path and offers a safe rewind. Explain the tradeoff neutrally. The jar was suitable for reuse, but the other job needed it. The game must never teach that a useful item is inherently waste. Also test a flexible item with two equally successful futures and two distinct journal illustrations.

### Design and verify 100 levels

Store final levels as versioned static data generated or authored at development time. Give each an English title, region, human-readable intent, tier, unique ID, stable seed if generated, stacks, item conditions, orders, shelf capacity, first-clear reward manifest, teaching tags and a verified solution trace in test data. Never use arbitrary shuffles at runtime.

| Levels | Region | Main design idea | Items per board | Stacks | Shelf |
| --- | --- | --- | --- | --- | --- |
| 1 to 8 | Driftwood Harbor | Exposed items, one buried item, then planning | 3 to 8 | 2 to 3 | 0 to 2 |
| 9 to 20 | Glasshouse Garden | Reuse familiar containers, two open jobs | 7 to 12 | 3 to 4 | 2 |
| 21 to 32 | Pinewood Trail | Material-specific jobs and a tempting wrong parking move | 9 to 14 | 3 to 4 | 2 to 3 |
| 33 to 45 | Lantern Village | Repairable versus worn versions, one flexible object | 10 to 16 | 4 | 2 to 3 |
| 46 to 60 | The Old Works | Specialist collection, mixed materials and order timing | 12 to 18 | 4 to 5 | 2 to 3 |
| 61 to 73 | Sauna Cove | Two valid futures and sparse waiting space | 12 to 20 | 4 to 5 | 2 to 3 |
| 74 to 86 | Windmill Hill | Parallel jobs with overlapping filters | 14 to 22 | 4 to 5 | 2 to 4 |
| 87 to 100 | Beacon Point | Combine known rules, ending in a lighthouse delivery | 16 to 24 | 4 to 5 | 2 to 4 |

- Handcraft levels 1 to 10, each region opener, each region finale and the last five. Give each region a recognizable puzzle shape. Every fourth or fifth puzzle should be a simpler breather. Finish with a satisfying solution using familiar objects. Do not raise difficulty by hiding information or making touch targets smaller.
- Generate other candidates by constructing a legal job-consumption trace, distributing objects into stacks, and inserting planned shelf dependencies. Verify candidates with an independent search over the actual move reducer. Reject trivial repeats, palette swaps, one-route filler, unsolvable openings and duplicates up to column permutation and mechanical item equivalence. Also compare teaching intent and solution patterns by hand.
- Use memoized deterministic depth-first search or equivalent with a canonical key for remaining stack positions, shelved item capabilities, open order IDs and remaining counts, and queue cursor. Preserve instance mapping when translating a cached move. Prune impossible residual assignments with conservative feasibility tests. Use a worker or bounded yielding for live hints. Invalidate stale hints after a move, undo, restart or level change.
- For offline validation, replay every witness against the production reducer. Measure the minimum required parking actions with a cost-aware search or certified bound. Keep mastery optional, such as “Finish with at most 2 shelf moves”. Publish a target only if verified. Use the current history branch for the count. Never penalize reading, hints, undo or accessibility settings. Keep at least one solution within base capacity for every puzzle.
- Report distinct canonical layouts, shortest verified solution lengths, required parking, first appearances of rules, content coverage and solver times. Use these data and human playtesting to revise difficulty spikes. Never ship a seed lottery or claim variety purely from 100 IDs.

## 4. Object library and learning

Use stable IDs separate from English labels. The table is the complete catalog of 60 starting identities. A count of 60 means visibly different objects. A damaged version, mirrored sprite or recolor does not increase the count. The primary family is a game inventory tag, not real-world disposal advice. Objects can carry secondary tags. Distinguish intact, repairable, worn, damaged and specialist-only variants in art and in writing. Introduce new items in small groups, then reuse them in changed contexts.

| Primary family | Named objects | Count |
| --- | --- | --- |
| Timber | wooden chair, apple crate, oar, picture frame, stool, shutter, birdhouse, drawer | 8 |
| Metal | green watering can, bicycle, tin pail, brass bell, saucepan, garden rake, door hinge, biscuit tin | 8 |
| Glass | glass bottle, jam jar, vase, lantern globe, windowpane, glass float, mirror | 7 |
| Textiles | sweater, sail, scarf, canvas bag, blanket, curtain, sun hat, pair of mittens | 8 |
| Paper | cardboard box, newspaper, map, notebook, paper tube, postcard, paper bag | 7 |
| Plastic | plant pot, toy boat, comb, storage tub, rain barrel, beach spade, plastic basket | 7 |
| Ceramics | teacup, clay pot, tile, plate, jug, roof tile, ceramic bowl | 7 |
| Components | radio, battery, desk lamp, alarm clock, camera, torch, hand-crank generator, table fan | 8 |

For each identity author an original illustration, a legible small silhouette, condition overlays, primary and secondary material IDs, first encounter, permissible routes by condition, a short clue, a reason for each invalid route, a journal fact, a tiny piece of island history and at least one visible second life. All 60 appear in the first-clear campaign. Place a meaningful subset of at least 15 as individually inspectable persistent scene objects, one tied to each project. Track the rest through illustrated journal outcomes and project detail views. One object should feel like a personal discovery, even if later encountered again.

### Examples to carry into production

| Discovery | Condition clue | Valid outcome | Visible consequence |
| --- | --- | --- | --- |
| Watering can | “The handle is loose. The can still holds water.” | Repair | Brass rivet and a hook beside the greenhouse door |
| Glass bottle | “Clean, intact, and just the right height for a stem.” | Reuse | A single blue flower on the café windowsill |
| Cardboard box | “Clean and flat. The paper mill can use this.” | Recycle | A bundle of paper for the island's new maps |
| Wooden chair | “One joint wobbles. The wood is sound.” | Repair | A reading seat under the apple tree |
| Bicycle | “The chain has slipped. The frame is sound.” | Repair | A delivery bicycle follows the village path |
| Sweater | “One cuff has come undone.” | Repair | A mended cuff in the workshop window |
| Worn sweater | “Too thin to mend. One panel is still strong.” | Reuse | A pouch for the gardener's tools |
| Radio | “The repair shop can test this old set.” | Specialist repair | Quiet original music becomes available at the café |
| Loose battery | “This needs a battery collection point.” | Specialist collection only | A sealed collection unit leaves on the service boat |
| Jam jar | “Clean and intact. A lantern or a new glass container?” | Reuse or suitable glass recovery | A lantern or a new bottle for the café |

Use the singular “battery” only for the collection example. Never yield ordinary crafting components directly from batteries.

### The Island Journal

- Make a pocket field guide with three illustrated tabs, Finds, Wildlife and Places. Show the exact number discovered. Every entry opens from a consistent touch target and closes back to precisely the previous state. Filters and scrolling must work on a short phone screen.
- Each find has Before and After art, an optional short human story, the actual chosen outcome and one verified fact. Example story for the can, “Someone scratched a tiny wave under the handle. We left it there.” Example fact, “Repair keeps the original object in use.” Aim for 8 to 18 words per fact and a maximum of two short sentences per story. Label story and fact distinctly.
- For flexible objects, record additional discovered futures on valid replay without duplicating inventory. Fictional island recipes and resource quantities must be distinguishable from real material processing. Make the benefits of careful repair and direct reuse understandable in play. Avoid quizzes, shame, guilt and absolute claims about environmental impact.
- Check factual claims against accessible, credible sources such as official waste authorities, public environmental agencies and battery collection programs before shipping. Maintain `docs/learning-sources.md` mapping each factual entry or group to a source URL, scope, date checked and applicable exception. Keep sources out of the portal UI. If a detail cannot be verified, use a simple observable fact about that object or mark it for review outside the game.
- Local rules vary. Do not imply that mirrors, panes, ceramics and drinks bottles share a bin, all plastic is locally collected, or that a generic recycling symbol guarantees acceptance. Use “On this island…” for fictional collection arrangements. Show a specialist taking over electronics and workshop hazards. No disassembly directions for batteries or electronics, no handling broken glass and no unsafe heating or cutting instructions.

## 5. One connected island with a visible history

Design one geography and one coherent scale. Anchor the harbor at the lower left, garden inland above it, forest behind, village in the middle, brick works on the east shore, sauna on a sheltered southern cove, windmill on a ridge and lighthouse on the far headland. A stream, footpath and bluff should make the spaces feel connected even before restoration. Far regions remain visible as soft silhouettes. Do not cover the island with numbered padlocks.

For each region, authored art layers represent abandoned, partly mended, functioning and flourishing states. Restore terrain between construction sites, including walkways, plant cover, water details and animal habitat. Model progress by solved levels and completed unique structures. Change something visible after every first clear, even a single mended board, recovered piece of beach or returning flower cluster. Avoid simply increasing saturation. Fix the world seed so scenery never randomly relocates between visits.

### Project schedule

Each milestone unlocks one restoration fully funded by the materials earned in its interval. Use this order, with project 1 available immediately after level 1. Project 15 is the campaign finale. Let the player queue unlocked construction for later without losing its reserved supplies. Give each project a distinct action and silhouette.

| ID | After level | Project | What the player sees or unlocks |
| --- | --- | --- | --- |
| P01 | 1 | Landing pier | First board drops in, gull lands, delivery route starts |
| P02 | 8 | Boathouse | Hull repaired, first machine fits inside, drip of coins |
| P03 | 14 | Potting shed | Drawer becomes a planter, decoration placement opens |
| P04 | 20 | Greenhouse | Reclaimed panes and mended can, seedling production |
| P05 | 26 | Forest footbridge | Reused timber spans stream, small wildlife trail |
| P06 | 32 | Ranger shelter | Mended canvas roof, field observations and trail signs |
| P07 | 38 | Village café | Secondhand chairs, bottle vase, warm interior, coin production |
| P08 | 45 | Market square | Restored bicycle and awning, decorative trade choices |
| P09 | 52 | Repair workshop | Broken shutters rise, offline restoration jobs become available |
| P10 | 60 | Sorting hall | Service boat collection and automated material recovery |
| P11 | 67 | Beach changing hut | Rope walk and restored dunes, beach finds on display |
| P12 | 73 | Seaside sauna | Small timber sauna, soft steam, calm reflection |
| P13 | 80 | Windmill | Repaired sail turns slowly, higher passive production |
| P14 | 86 | Hilltop lookout | A framed panorama and a repaired viewing instrument |
| P15 | 100 | Lighthouse | Lantern room repaired, steady amber glow and a homecoming boat |

Show the first partial state when supplies arrive. For P01, use the construction preview to show the partial state. Every project has a unique half-finished visual. Let players preview two finish treatments at no cost, such as blue or green trim, and change them later. Never block progression on style choices. After all 100 levels and all 15 projects, show a short, skippable sequence of the first boat returning. Hold on the restored island in the same composition as the opening. “The light is on again.” Return to free play with replay, decoration, journal and a seamless before/after control. No repeated ending on refresh. Offer a replayable memory in the journal.

The before/after comparison is a signature feature. Render the same view with the same zoom, crop and camera center. Move an unassuming divider across the scene to reveal the abandoned shoreline beneath it. Provide “Before” and “Now” buttons and keyboard controls as equivalents. Comparison is read-only. Restore normal picking and current state on exit. Do not render two live simulations.

## 6. Economy, machines and return visits

### Progression must work with zero waiting

Use integer quantities. The eight materials are timber, metal, glass, textiles, paper, plastic, ceramics and components. Give each its own icon, name, pattern and consistent silhouette. Coins buy optional finishes, machines and decorations. Seedlings buy plants. No premium currency, energy system, debt, loot boxes, expiring progress, speed requirements or required ads.

Each puzzle awards a fixed first-clear bundle representing the island crew's shared recovery work. Repaired objects remain intact. Do not show a chair being simultaneously repaired and shredded into timber. An outcome affects the journal and scenery. Equivalent valid routes earn enough for identical campaign progression.

- Define interval i as the levels strictly after the prior project milestone up to and including the next one. For P01 use L1 only. Store a concrete recipe for every project in content. P01 costs 2 timber and 1 metal. L1 awards exactly those plus 5 coins. P02 costs 8 timber, 4 metal and 2 textiles. Distribute these across L2 to L8, adding at least 2 spare materials by L8. P04 leans on glass and timber, P12 on timber and ceramics, P15 on glass, metal and components.
- For the rest, start at 2 to 4 guaranteed material units per level with 2 to 4 families per recipe. Author recipes and manifests together. The total interval bundle must cover the whole recipe and leave a small surplus. Assign a guaranteed first-clear reward of 5 coins and from L9 onward 2 seedlings in addition to materials. Tune via simulation. Document all values in a single content file.
- Automatically allocate the scheduled part of each reward to its labeled project reserve, including projects the player has postponed. Put excess in a separate spendable stock. Show players how much timber is set aside for the next building. Machines, decorations, replays and upgrades may use only spare stock and optional currencies. Spending can never prevent completion. Building a project consumes only its reserve once. Unlock L(n+1) on first clear of Ln regardless of currency or an unbuilt optional site. If P15 is ready early, make remaining sites obvious before the ending.
- First clear, project completion, machine purchase, reward claim and each daily claim are idempotent transactions. Replaying any solved puzzle is free. Grant 2 coins and 1 seedling per completed replay and no extra reserve, first-clear payout or duplicate story objects. Keep play enjoyable without doing the same puzzle for currency. Add a straightforward optional exchange for spare materials so every decoration remains attainable after the campaign.
- Run a headless player through all levels with no offline production, no machines, no bonuses, no dailies, and maximum optional spending of available surplus. Assert all 15 projects can still be built at their milestones. Repeat with all projects deferred, then built together. Publish a table of balances.

### Automation with a physical presence

Show installed machines working at the relevant place. Tapping one reveals its job, actual output, next collection and upgrade benefit in plain English. Machines amplify the optional economy. They never play levels for the player. Keep output deterministic. The following are baseline numbers. Use one in-game minute equal to one real minute for these optional systems. These are passive producer rates. The player can continue sorting even when storage is full.

| Machine | Unlock | Base job | What changes on screen |
| --- | --- | --- | --- |
| Sorting belt | P02 | 1 spare metal per 10 minutes from harbor deliveries | Tin travels along a short belt |
| Storage rack | P03 | Raises passive storage per output type from 30 to 60 | Labeled boxes fill progressively |
| Irrigation pump | P04 | 1 extra seedling per 5 minutes | Water passes into greenhouse channels |
| Woodworking bench | P05 | 1 spare timber per 10 minutes | Planed boards accumulate |
| Sewing machine | P06 | 1 spare textile per 10 minutes | A small awning slowly takes shape |
| Cargo tricycle | P08 | Transfers pending goods to spare stock every 10 minutes | The old bicycle gains a cargo box |
| Repair bench | P09 | Restores one queued decorative find every 10 minutes | A cleaned trinket appears on a shelf |
| Recovery press | P10 | 1 selected spare paper, plastic or metal per 10 minutes | A compact bundle appears beside the press |

P02 generates 1 coin per 5 minutes, P04 generates 1 seedling per 5 minutes, P07 generates 2 coins per 5 minutes. P13 gives one extra unit per five completed base building cycles per producer. Carry fractional progress as integer remainders. Make the first belt a free installation. Initially price remaining machines at 15 to 35 coins. Give each two upgrades. Production and delivery machines can reduce intervals to 80% and 60% of the base. Storage can rise to 90 and 120. Show exact effects before purchase. Repair jobs use named finds from a repeatable optional workshop list, finish into display variants or a fixed coin payout, never consume campaign objects, and stop when the queue is empty. Give a manual puzzle-earned alternative for every functional benefit that would otherwise require waiting.

Simulate from timestamps and a bounded event schedule, never a timer per item. Use the same reducer online and on return. Settle elapsed time before changing a rate, queue, cap or output choice. Process simultaneous production before collection. A full output container pauses that producer without unlimited catch-up. Collection is also free manually. Cap unattended production at 4 hours per absence, advance the settled timestamp through the entire absence, and never grant negative or duplicate time. Going backwards on the clock cannot create credit. Test 1 minute, 59 minutes, 4 hours, 2 days, clock rollback, repeated refresh and interrupted claims. Keep offline earnings as a compact dismissible note. No income pressure.

### Wildlife, decoration and daily tasks

Bring back these 12 species at explicit milestones. Give them unique silhouettes, one subtle behavior and an optional verified fact. The return is a narrative milestone. Avoid implying real animals can be attracted by litter or by feeding them.

| Trigger | Species and behavior |
| --- | --- |
| P01, P02 | Herring gull steps along a post, mallard paddles round the boathouse |
| P03, P04 | Bumblebee visits clover, red admiral butterfly rests on a flower |
| P05, P06 | Red squirrel crosses a branch, great spotted woodpecker peeks around a trunk |
| P07, P08 | White wagtail follows the path, hedgehog noses around a hedge |
| P10, P11 | Dragonfly settles beside the stream, Eurasian oystercatcher walks along the shore |
| P13, P15 | European hare pauses on the hill, grey seal surfaces beyond the rocks |

Define exactly five new decorations per region. Use region-specific placement sockets with valid surface tags, an accessible list alternative, preview, confirm, cancel, move, store and restore actions. Give at least five suitable sockets per region. Ensure items can be seen, moved and placed together without covering essential interactions. Purchases persist in inventory even when stored. Keep the first item free after P03.

| Set | Pieces |
| --- | --- |
| Harbor | rope coil, buoy garland, anchor planter, dock bench, model boat |
| Garden | herb box, rain chain, flower arch, potting table, stepping stones |
| Forest | log seat, trail marker, fern cluster, carved owl, mushroom patch |
| Village | café easel, window basket, bicycle stand, market parasol, book exchange |
| Works | enamel sign, gear sculpture, parts cabinet, tool wall, crate trolley |
| Cove | striped deck chair, towel rail, driftwood mobile, dune grass, wooden bucket |
| Hill | weather vane, wildflower bed, picnic blanket, stone wall, wooden kite |
| Beacon | spyglass, chart table, ship bell, signal pennants, brass compass rose |

Select exactly three different optional tasks per local date from unlocked actions. Examples include completing a crate, reusing two containers, visiting a journal entry or moving a decoration. Check the player's actual replayable levels and unlocked tools before choosing. No task may require a purchase, ad, specific time of day, unsolved future area or missing animal. Let replays count. Seed selection by date, store that day's choices, track progress by committed actions and claim each once for 3 to 8 coins or 2 seedlings. No streak loss. Retain claim IDs across date changes. Hide tasks until after the opening tutorial.

## 7. Visual direction and interface

Imagine a small Nordic coastal village built as a hand-painted museum miniature. Sun-faded red timber, weathered copper roofs, pale granite, amber window light, deep blue-green water and individual wind-bent pines. A gently elevated orthographic three-quarter view with approximately 2:1 projected ground diamonds. The player should recognize the lighthouse, café and boathouse by silhouette in a tiny screenshot. Warm daylight comes from the upper left. Shadows go lower right. Use restrained paper grain, irregular contour edges, local occlusion at contact points and soft reflected water color under the jetty.

### Color and craft

| Role | Starting color | Purpose |
| --- | --- | --- |
| Deep ink | `#193B40` | Text and fine illustrated contour |
| Shell | `#FFF4DC` | Reading surfaces, map paper and highlights |
| Deep water | `#20586B` | Ocean depth and cool shadows |
| Shallows | `#77BEB3` | Transparent coastal bands and ripples |
| Pine | `#285D4D` | Evergreen masses |
| Meadow | `#9BBE71` | Sunlit grass |
| Boathouse red | `#B94E3D` | Roofs and selected hero elements |
| Honey | `#F2B85B` | Lamplight, interaction emphasis and rewards |
| Old timber | `#967052` | Docks and boards |

Mix shades intentionally. Check actual foreground and background contrast. Do not use light yellow text on cream. Keep secondary surfaces matte. Use one readable humanist sans with a sturdy weight for controls, plus a restrained illustrated title on the harbor sign. Bundle licensed fonts locally if used. Avoid system emoji, stock clip art, generic dashboard cards, thick cartoon borders around everything, neon gradients, flashing particles, giant floating numbers and an ocean of identical rounded buttons.

Create genuine original illustrations with editable paths and layers. Where no art tools are available, draw custom SVG and Canvas assets in the repository. Budget detail for silhouettes, two or three shaded planes per object, condition details, cast shadows, highlights, handles and interior cutouts. For example a watering can needs a curved handle, rivet, angled spout, perforated rose and a dent. A chair needs a visible loose leg joint. Avoid presenting renamed geometric placeholders as final art. Give buildings roof seams, doors and windows, chimneys, drainpipes, signs, garden clutter, ground contact and different orientations. Reuse small motifs without duplicating whole buildings.

### Screen composition

- Treat the entire viewport as a game. No surrounding website, top navigation, hero copy or marketing sections. Show the scene to the edges. A small persistent cluster contains sound, pause and help. Use context-specific controls instead of a permanent row of all eight material counts. Collapse the balance into the project detail when space is tight.
- On desktop, let the island dominate the map state. On puzzle entry, move a physical wooden workbench into the foreground with generous stacks, clear job destinations, the queue in reading order and a shelf made of recessed slots. Keep a strip of the actual current district visible. Use an unobtrusive progress label such as “Crate 12 of 100”. Every icon has a text label or accessible equivalent.
- On portrait phones, place the current objective and active orders at the top, stacks in the middle and shelf plus Undo, Hint and Pause near the thumb. For a 360 px wide screen, five columns must fit with 12 px outer margins, four 6 px gaps and roughly 62 px per column. Use compact layered views with a stack count and free inspection sheet for deep stacks. Maintain generous actual hit areas. No tiny nested target on a tiny object.
- In short landscape frames, place orders in a side rail, keeping the main board and shelf visible. Open long lists in scrollable sheets. Recompute layout from the actual container using ResizeObserver and safe-area insets. Honor device rotation and embedding. No page-level scrolling, cropping, forced orientation, impossible fixed minimum widths or layout shifts on selection.
- Primary hit areas at least 44 by 44 CSS pixels, aim for 48. Body text about 16 px, compact labels at least 14 px at default scale. Support enlarged text with reflow. Normal text contrast at least 4.5:1, large text and essential non-text boundaries at least 3:1. Provide a high-contrast setting, visible focus and a concise live region for selection, errors and job completion. Offer native button equivalents for canvas interactions.
- The island camera has one-finger pan, optional zoom with visible plus and minus controls and a Home view. Clamp bounds to keep the island reachable. Differentiate tap and pan with a small movement threshold. A “Places” list focuses any unlocked landmark and is usable without precise aiming or drag.
- Keyboard users can traverse stacks, jobs and waiting spaces in visual order with Tab or arrows, activate with Enter or Space, cancel with Escape when permitted by the host, and reach a visible equivalent for every action. Capture shortcuts only with game focus. Respect portal-reserved keys. Keep focus inside an open modal, restore focus on close, allow keyboard-only onboarding through the ending.

### Comfort and sound

Avoid strobing, blinking, screen shake, white flashes, rapidly alternating stripes, high-contrast repetitive motion, sudden zooms, pulsing attention loops and large changes in luminance. The lighthouse is a steady glow. Use a soft shadow or static outline to call attention. Provide Reduce motion from first interaction, honor the OS preference by default and offer a separate ambient motion toggle. Reduced motion removes camera travel, parallax, windmill rotation, steam, animated water and particle trails. Show final states immediately with a still visual acknowledgement. No gameplay information or progress depends on animation completion.

Use small, original sound cues such as wood resting on wood, a muted metal click, a ceramic tap and a quiet shore wash. Optional sparse original instrumental ambience with independent controls for effects, ambience and music, plus master mute. Begin quietly only after a permitted user gesture. Fade changes gently. Save preferences. Suspend on hidden tabs, ads and pause, then resume only if all reasons to suspend have cleared. Never override a user's mute or platform mute. Include a silent path if Web Audio is unavailable.

## 8. Engineering contract

### Project boundaries

Separate the pure rules from rendering, persistence, platform events and content. A practical layout follows. Adapt it when the repository already has equivalent boundaries. Keep dependencies and build scripts cross-platform for a developer working on Windows 11. Include the package lockfile in the project files. Do not create a Git commit unless asked.

```text
index.html
src/
  main.ts
  app/          bootstrap, state machine, scene transitions, pause reasons
  puzzle/       types, rules, reducer, history, solver, hint worker
  island/       projection, camera, terrain, landmarks, wildlife, decoration
  economy/      ledger, recipes, machines, elapsed time, daily tasks
  content/      levels, objects, facts, stories, rewards, geometry, English strings
  ui/           HUD, orders, shelf, accessible controls, dialogs, journal
  art/          SVG sources, drawing functions, palette, renderer, sprite cache
  audio/        original cues, buses, volume preferences, interruption handling
  platform/     standalone, crazygames, mock, lifecycle and reward contracts
  save/         schema, validation, migration, revision control, recovery
scripts/        verify-content, solve-all, simulate, inspect-build, package
tests/          unit, integration, progression, browser, visual
docs/           design decisions, source notes, balancing, QA, release
```

The only authoritative puzzle mutation is a deterministic command. A view reads a snapshot and dispatches commands through a controller. Use immutable values or safely copied snapshots. Never use DOM state, animation timing, screen coordinates, wall-clock time or random draws as puzzle logic. Use plain serializable records in authored content. Supply runtime validation, typed IDs and descriptive errors that include level and object IDs.

```ts
type Route = 'repair' | 'reuse' | 'recycle'
type Source = { stack: number } | { shelf: number }
type Target = { orderSlot: number } | { shelf: number }
type Move = { from: Source, to: Target, instanceId: string }
type Job = {
  id: string
  route: Route
  count: number
  material?: MaterialId
  service?: 'battery' | 'electronics' | 'specialistRepair'
  acceptsOnly?: string[]
}
type Level = {
  id: number
  region: RegionId
  title: string
  intent: string
  stacks: ObjectInstance[][]
  orders: Job[]
  openSlots: number
  shelfSize: number
  reward: RewardManifest
  version: number
}
```

Define all referenced types concretely. `instanceId` must be unique within a level. Check it at command time to reject delayed pointer events. A specialist-only item can never enter a generic job, even if the route is otherwise correct. Validate that job filters have at least one compatible instance and that the full assignment and access order are solvable. The content validator must catch missing art, unreachable branches, broken translation keys, nonpositive costs where inappropriate, duplicate IDs and reference cycles.

Suggested state flow is bootstrap, restore save, first harbor or resume, playing, resolving, result, island, project, journal, workshop, decorating and ending. Pause and ad presentation are overlays with independent reasons. Keep a single transition owner, dispose all scene listeners and abort stale async tasks. Lock only the relevant control during a transaction. Opening the journal from a puzzle preserves that exact puzzle. Restore keyboard focus and camera state on return. On reload after a resolved win, show the correct result or island with the reward already accounted for.

### Rendering and performance

Use a fixed world coordinate system. A suitable projection is `x = (u - v) * tileWidth / 2` and `y = (u + v) * tileHeight / 2 - elevation` followed by camera translation and zoom. Sort by ground contact, then stable layer and ID. Use authored hit polygons and reverse depth order for island picking. Keep the puzzle as a crisp front-facing overlay. There is no need for a 3D engine.

Cache static terrain, recolor layers, repeated props and rasterized sprite sizes. Invalidate by region on world changes. Cap backing resolution appropriately on high-DPI phones, typically DPR 2 or lower for expensive world layers. Use requestAnimationFrame, elapsed-time movement, capped frame deltas and bounded pools. Avoid per-frame layout reads, repeated SVG parsing, giant transparent images and idle CPU work. Stop drawing static frames in reduced-motion mode. Run hint search off the main thread or in bounded chunks. Keep save writes outside animation loops.

Aim for 60 fps on a normal laptop and a stable 30 fps or better on modest phones. First visual response to input should be within 100 ms. Target less than 5 MB transferred to first interaction and less than 15 MB for the complete Basic package, with fewer than 300 files. These are internal budgets. Report measured values with environment details. Distinguish compressed transfer, uncompressed build and ZIP sizes. Preload the opening scene, then preload the next district before showing it. No invisible clickable objects while art loads. Recover from failures with readable local fallback artwork.

### Saving and resilient return

- Keep a compact versioned save under a unique namespace such as `finnvek.gullberryCove.save.v1`. Include schema and content versions, revision, last settled time, settings, tutorial flags, current level and command history, completed IDs, first-clear and replay transactions, mastery, reserves, stock, coins, seedlings, project states and finishes, machines, jobs, time remainders, journal paths, wildlife, owned and placed decorations, daily tasks, claims and ending state.
- Derive redundant data from IDs and definitions. Persist important actions immediately as one consistent snapshot. Award a level and mark it complete in the same transaction before celebration. No animation callback may issue currency. Keep a last-known-good backup, handle corrupt JSON and unknown future versions safely, and avoid overwriting recoverable data. Replay saved commands under the correct level version. If an old board no longer exists, restart only that crate, preserving permanent progression.
- Guard storage access, quota exceptions, disabled cookies, private mode, iframe restrictions, two tabs with the same save and repeated callbacks. Compare revisions before applying stale writes. Use a single active writer where possible. Do not clear unrelated keys. A dedicated reset needs clear confirmation and only affects this game. Make volatile mode honest with a quiet “Progress can only be saved for this visit” notice. Never pretend a failed save succeeded.
- Suspend puzzle inputs and active audio when hidden. Persist on committed changes, pagehide and meaningful lifecycle boundaries. Restore without skipping a puzzle. Settle background production once. Test browser back/forward cache, browser refresh mid-drag, hiding the tab in a modal and reconnects. No time advantage comes from repeatedly blurring and refocusing.
- Offline-first means the standalone build runs without any internet once served from a local static server. Include a zero-external-dependency local run command after build and test with nonlocal requests blocked. Make no assumption about ES modules under file URLs. Avoid a service worker in portal builds. Never require cloud login to play.

## 9. Portal and revenue integration

Use the official HTML5 documentation linked below. Check it again at implementation time. Keep a short dated note in `docs/portal.md` stating the requirements verified, SDK version and checks still requiring the developer portal. If live access is unavailable, use the conservative Basic configuration and state which details remain unverified.

- [CrazyGames launch overview](https://docs.crazygames.com/)
- [Technical requirements](https://docs.crazygames.com/requirements/technical/)
- [Gameplay requirements and viewport sizes](https://docs.crazygames.com/requirements/gameplay/)
- [SDK introduction](https://docs.crazygames.com/sdk/intro/)
- [Game events and settings](https://docs.crazygames.com/sdk/game/)
- [Progress and data](https://docs.crazygames.com/sdk/data/)
- [Advertising rules](https://docs.crazygames.com/requirements/ads/)

### Profiles

| Target | Expected behavior |
| --- | --- |
| standalone | Local assets and storage. No SDK download, no ad calls, no external requests. |
| crazygames-basic | Same full game with ads and purchases completely disabled. Follow the current Basic rules. Prefer a no-SDK build when permitted. If using SDK, implement required gameplay events. |
| crazygames-full | Separate opt-in build configuration, official SDK, settings, lifecycle, data and optional rewarded opportunities only when eligible. Keep disabled for initial distribution. |
| test | Local mock simulates initialized, unavailable, delayed, muted, success, error and duplicate callbacks. Never expose debug grants or fake ads in release bundles. |

Keep all platform globals behind one narrow adapter with initialization, game state, settings, storage, availability and rewarded result methods. Core gameplay imports only this contract. Do not package another portal's SDK or branding. Do not use query strings or player controls to enable monetization. The standalone and Basic builds must each work with all optional third-party requests blocked.

For the documented HTML5 SDK v3 integration, load the official script only in the appropriate build, await `window.CrazyGames.SDK.init()` before use, bound initialization failure and protect against a late response overwriting active state. Call `game.gameplayStart()` when the player really can play. Pair with `game.gameplayStop()` for an actual game break, menus or level end and resume on return to active play. Do not manufacture extra portal start/stop events solely for browser focus changes. Read `game.settings.muteAudio` initially and subscribe to settings changes. Remove listeners on disposal. Respect the portal's fullscreen controls. No custom fullscreen button, external promotion, redirects or unnecessary permissions.

For a Full integration, use the official data module for progress when applicable. Validate saved account data before writing defaults, respect the SDK's guest and account behavior, and plan a non-destructive migration of the Basic local save. Do not blindly merge inventories, perform double cloud grants or overwrite newer progress after a login change. Isolate per-account writes. A failed SDK initialization must not destroy a valid save. Clearly document fallback and recovery behavior.

### Optional rewards, only in an eligible Full build

Start with one implementation, an occasional second pouch of spare materials after a milestone result. Never double the protected project reserve or first-clear flags. Additional candidates for a later configuration are a bonus decoration, extra offline earnings or a shorter optional workshop job. Hints, undo, restart and enough shelf space are always free. No ads on the active board, no mandatory viewing, no banner layout, no automatic ad requests on launch and no forced interstitials.

Use equal visible choices such as “Continue”, “Use 10 coins for extra supplies” and “Watch an ad for extra supplies”. State the exact amount before the player opts in. Provide the same reward through earned currency. If unavailable, remove the ad option entirely. Keep the normal path prominent and immediately usable. Do not show on every result or during the tutorial. Respect current SDK limits and portal policy.

Only an explicit opt-in may trigger a request. Lock once per opportunity, record an ID, pause and silence correctly, grant exactly once on confirmed successful completion, and restore the previous state on all handled exits. An error, blocked request, absence of fill, cancellation or timeout gives no reward and costs nothing. Ignore duplicate or stale callbacks. Never allow a missing callback to freeze the game. Test the entire matrix with the mock. Never report an actual production ad or portal preview test unless it truly occurred.

## 10. Implementation sequence

Complete these milestones in order. At each boundary run relevant checks, inspect the result in a browser, correct visible defects and update the progress note. Milestone 1 is a quality benchmark for the rest of the game. Continue automatically through milestone 6.

1. **Prove the game is fun.** Deliver the real harbor composition, final-quality watering can and bottle, playable L1 to L3, responsive controls, shelf and undo, save/reload and the pier repair with a returning gull. Inspect phone and desktop screenshots. The important question is whether someone can tell what changed on the shore and why. Correct the feedback loop before making 97 more puzzles.
2. **Prove depth.** Implement the reducer, rule filters, flexible outcomes, specialist lane, hints and full offline solver. Build L4 to L10 and a hard test board. Verify all opening boards, dead ends and safe rewinds. Make tutorial hints skippable and replayable.
3. **Prove the living island.** Build all 8 regions, all 15 projects, unique scenery transitions, object memories and a working comparison control. Add the complete catalog, wildlife, journal, machine jobs, optional spending, cosmetic placement and daily tasks. Exercise each interaction before polishing it.
4. **Finish the campaign.** Author, generate, curate and solve levels 11 to 100, verify all content is reachable, simulate the economy, and play the ending. Revisit the first 10 and last 10 for pacing and visual continuity. Remove development shortcuts from production.
5. **Harden.** Finish all final art, sound, responsive layouts, input parity, save validation, performance and portal profiles. Play from a clean save and from a late save. Check the game inside a resizable embedded frame and below a nested URL path.
6. **Deliver.** Run all checks on the final source, generate both release builds, inspect and extract archives, serve the extracted files and play again. Document concrete results and any checks that genuinely require another environment. Do not stop at a polished menu.

## 11. Acceptance tests and evidence

Provide documented package scripts equivalent to the following. Make the commands in the actual README copyable on Windows and usable in CI. Use local project dependencies for tests. Avoid shell-specific ZIP, copy or cleanup commands. Scope cleanup strictly to this project's generated directories.

```text
npm ci
npm run dev
npm run typecheck
npm run lint
npm test
npm run validate:content
npm run solve:all
npm run simulate:economy
npm run test:e2e
npm run build:standalone
npm run build:crazygames-basic
npm run package
npm run verify:release
npm run preview
```

### Required automated checks

- Inspect all content counts, ID references and unique silhouettes. Confirm 100 levels are present and playable, each has a valid witness, each uses only available rules and all 60 objects occur in the campaign. Prove at least one unassisted solution per level. Keep a machine-readable solver report out of the release ZIP.
- For each legal move, the combined number of remaining stack items, shelf items and delivered items is invariant. Outstanding order units equal undelivered items. A rejected move is a no-op. Move then undo gives a deep-equal gameplay snapshot. Include tests for duplicate objects, a full shelf, exact filters, completed job replacement, wrong service, wrong condition, ambiguous choices, empty stacks, invalid indices, rapid input and stale solver responses.
- Validate the four specified fixtures, including wrong early reuse in the branching board. Play a level via taps, drags and keyboard separately. Verify each gives identical final state. Reload after a shelf move, undo after reload, restart and finish. End and reopen a completed level without a duplicate payout.
- Test 100 first clears and 15 builds both with and without optional spending. Reach all 12 wildlife, all 40 decorations and all 8 machines including upgrades in a finite simulated postgame. No negative quantities, infinite repeat payout on reload, duplicated collected item or stalled queue. Confirm identical outcomes for one long tick and many short ticks over the same eligible elapsed time.
- Check three daily tasks at first eligibility, midnight rollover, timezone change, repeated login and a complete island save. No task requires an inaccessible object or unreleased content. Verify disposal of a stale selection when the underlying save changes.
- Cover corrupt, missing, old and future save versions, permission errors, storage quota, two open tabs, muted audio, no audio context, slow loads, SDK absence and all reward callback permutations. Verify the Basic build has zero ad prompts, requests and fake buttons.
- Include an automated campaign walkthrough driving the real reducer and a browser flow from a new save to at least P01, an intermediate project and the ending via test-only fixtures. Never confuse an injected late save with a complete manual playthrough. Keep fixtures and internal links out of player-facing builds.

### Browser and art checks

Use Playwright or the repository's equivalent if available. Exercise Chromium and WebKit where possible. Check Edge, Safari, a modest Android phone and a Chromebook-class environment when genuinely available. Clearly label viewport emulation, CPU throttling and simulated touch. Do not claim physical device testing from a desktop viewport.

| Viewport in CSS pixels | What to inspect |
| --- | --- |
| 320 x 568 and 360 x 640 | Compact portrait, first tutorial, five stacks, open journal, daily rows |
| 390 x 844 and 412 x 915 | Comfortable touch reach, safe areas, island placement |
| 667 x 375 and 800 x 450 | Short landscape, queue drawer, shelf, result and settings |
| 821 x 462 and 907 x 510 | Small portal iframe at DPR 1, longest text, keyboard focus |
| 1077 x 606 and 1216 x 684 | Intermediate desktop layouts and resizing during drag |
| 1280 x 720, 1366 x 768 and 1920 x 1080 | Main landscape art, readable UI, sharp scaling |
| 768 x 1024 and 1024 x 768 | Tablet rotation, project selection and before/after comparison |

Capture representative screenshots for the original harbor, first legal move, late crowded board, completed pier, greenhouse with the can, island halfway through, journal, decoration preview, lighthouse ending, full restoration and comparison slider. Open the images and visually inspect them. At minimum compare the same scene at portrait and small desktop sizes. Look for obscured objects, unreadable queue labels, disconnected footprints, weak silhouettes, duplicate-looking assets, clipped shadows, overlapping UI, accidental browser scrolling, hidden focus and inaccessible controls. Check muted, reduced-motion and high-contrast states. Fix and recapture. The game's art must remain appealing when entirely still.

Run repeated transitions and a longer session to detect accumulating listeners, audio layers, runaway timers, memory growth and duplicated rewards. Inspect console and network failures. Measure realistic cold boot, package size and input latency. If rendering tools are unavailable, document the exact limitation and run all independent checks.

### Packaging

Produce `dist/standalone/`, `dist/crazygames-basic/`, `release/Gullberry-Cove-Standalone.zip` and `release/Gullberry-Cove-CrazyGames-Basic.zip`. Keep separate build outputs. Each ZIP must contain `index.html` directly at its root, relative asset paths, correct file name case, local fonts and art, production JS/CSS and required license notices. Include no enclosing directory, development server, tests, debug controls, credentials, repository history, node_modules, unrelated files, remote art or source maps. Use no root-relative asset URLs. Verify workers, fonts, image references and audio after extracting to a clean directory under a nested URL. Provide the uncompressed file count and byte sizes. Document the Full build flag separately. Do not label any archive approved by a portal.

Provide these additional files in the source repository outside the game ZIP.

- `README.md` with prerequisites, installation, commands, controls, how to open the local game, save behavior, clean build, relative path hosting and troubleshooting.
- `docs/content.md` with examples for one new object, one condition, one level, one landmark and one optional recipe. Explain how to validate and solve a changed level.
- `docs/art-and-audio.md` with an asset manifest, original sources, edit instructions, generation scripts if used, font and asset licenses, and attribution.
- `docs/learning-sources.md`, `docs/balance.md` and `docs/portal.md` with verified information and relevant caveats.
- `docs/qa.md` with dated checks, exact build tested, command results, solver summary, economy evidence, browser and viewport coverage, screenshots, measured sizes and known limitations.
- `docs/store-copy.md` with a short original English description, controls, appropriate genre and tags, plus three truthful thumbnail compositions using actual gameplay. Suggested lead, “A broken chair, an old radio and a quiet island. Sort each find, give it a second life and bring the lighthouse back to life.” Adjust the language to match the finished build. Keep marketing material out of gameplay.

## 12. Definition of done and final response

A new player can make a meaningful first move without reading a guide. They can identify an object by its drawing, make a choice based on its condition, recover from a mistake, finish a puzzle and recognize what changed on the island. They can close the game, return to the same progress, complete all 100 levels without ads or waiting, restore the lighthouse and continue decorating. The visual payoff must be clear in a still before/after pair. All counts must describe implemented, reachable content.

In your completion reply, give the developer the exact local launch command, the path to the tested CrazyGames Basic archive, the standalone archive and paths to evidence. Summarize actual delivered counts against targets, tests run and their results, measured package sizes, omissions and checks still requiring a real portal or physical device. State which features are disabled by design. Where something failed, explain what remains and the exact next step. Never assert that generated, simulated or untested work has passed a review it did not receive.

Begin now by inspecting the repository. Then build and verify Gullberry Cove.

