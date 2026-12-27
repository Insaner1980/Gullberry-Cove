# Portals

Nothing has been uploaded, submitted or approved anywhere. The archives are tested only on this computer.

## Builds

| Build | For | Portal code | Ads |
| --- | --- | --- | --- |
| `standalone` | Own site, itch.io and similar | none | none |
| `crazygames-basic` | CrazyGames Basic Launch | none | none |
| `crazygames-full` | Later CrazyGames Full Launch | HTML5 SDK v3 | one optional reward |

Standalone and Basic share one build and identical ZIP contents. Each has its own output folder and delivery filename. Full remains a separate build.

## CrazyGames Basic Launch

Requirements read from docs.crazygames.com on 2026-12-22. Check them again on the day you submit.

The figures below come from testing both release packages in Edge on 27 December 2026. For current values, run `npm run package` followed by `npm run verify:release` and read `reports/release.json`.

| Requirement | This build |
| --- | --- |
| At most 250 MB and 1500 files | 14.30 MB unpacked, 228 files (14.09 MB ZIP) |
| At most 50 MB before play, 20 MB for the mobile home page | 2.13 MB requested before the first move |
| Gameplay within 20 seconds | Basic was playable after 1.05 seconds on the local test machine |
| Relative paths | Yes, played below a nested address |
| Ads disabled, SDK optional | No SDK, no ad buttons |
| Works in Chrome and Edge | 113 Edge tests and 17 targeted Chrome tests passed |
| Readable at the listed frame sizes | 17 sizes tested, including 821x462, 907x510, 1077x606 and 1216x684 |
| Phone 800x450 and tablet 1080x607 | Emulated only |
| No own fullscreen button, no links to other sites | None |
| No text selection while playing | Set in CSS |
| Suitable for PEGI 12 | No violence, gambling, chat or purchases |

Still to do in the developer portal: create the account, fill in the game page, upload `release/Gullberry-Cove-CrazyGames-Basic.zip`, run their preview and quality tool, test on a real phone and in Safari, and submit. The rules on site lock, accounts and the user module were not read.

## CrazyGames Full Launch

```powershell
npm run build:crazygames-full
```

This is the only build with portal code. It is not packed into a ZIP on purpose, because it has been tested only with a stand-in for the SDK.

- Loads `https://sdk.crazygames.com/crazygames-sdk-v3.js`. If that fails, takes more than six seconds or cannot access saved data, the player can retry or play a separate island on this device.
- Reports when play starts and stops.
- Follows the site's mute setting.
- Uses the portal's data module and carries over a local save when the portal has no primary save. When both islands exist and differ, the player chooses which one to continue. Only the selected island receives the new moves.
- Offers one rewarded ad as another way to pay for a rescue from a full shelf, when it would cost coins. It pays once, only after the ad has finished. No ad is ever started without a tap.

Still to check with the real SDK: loading, an actual rewarded ad, an ad blocker, the mute switch, cloud saves on two devices, and whether the portal wants its data module declared.

## itch.io

Read from search results for the itch.io HTML5 guide on 2026-12-22: a ZIP with `index.html` at its root, at most 1000 files, 500 MB in total and 200 MB for one file. The standalone ZIP fits. Suggested frame: 1280 by 720, with the mobile friendly option.

## Generated art

The pictures are generated, see [art-and-audio.md](art-and-audio.md). What was found on 2026-12-22, from search results and not from the full terms:

- **CrazyGames**: no separate rule was found. Their requirements ask for original names and assets. Ask them if in doubt.
- **itch.io**: project pages ask whether generated content was used. Answer yes for graphics. Code and text were also written with AI help.
- **Newgrounds**: generated art is not allowed in their Art Portal. How that applies to games is unclear, so ask before uploading.
- **Poki** and **Kongregate** have pages of their own about AI. Read them before applying.

## Name

Check the name Gullberry Cove in stores and trademark registers before publishing.
