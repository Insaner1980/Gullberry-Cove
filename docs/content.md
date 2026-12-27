# Changing the content

After any change here run:

```powershell
npm run validate:content
```

It finds missing pictures, sounds, sources and wrong counts. The counts (84 finds, 10 places and so on) are written in `scripts/validate-content.ts`, so raise them there when you add something.

## A new find

Add a line to `src/content/objects.ts`:

```ts
['whistle', 'Tin whistle',
  'It knows one tune and plays it well.',
  'Covering the holes of a whistle makes the air inside longer and the note lower.'],
```

The first text is its story, the second a fact of 8 to 18 words with a source in `docs/learning-sources.md`. It needs two pictures in `public/art/finds`, `whistle.webp` and `whistle-after.webp`, and a sound with the same id in `src/audio/foley.ts`.

Append the same id to `FINDS` in `src/puzzle/levels.ts`. After the first 14 finds, a new one appears every second level in list order. If it looks like another find at a small size, add the pair to `LOOKALIKES`, and they never share a pile.

## A new decoration or animal

Both are in `src/content/island.ts` and need a frame in `src/art/island-sprites.json`. The place is a point on the ground in pixels of the painting. Prices follow the order: 120 coins for the first thing and 30 more for each one after it.

A decoration must stand on dry land, inside `SHORE` in the same file. An animal also needs a voice with its id in `src/audio/voices.ts`: a few slides from one pitch to another.

## A building that answers a tap

They are in `src/content/landmarks.ts`: the area that can be tapped, the windows that light up, the chimney, a sound (the id of a find or a voice) and one line of at most 60 characters. Everything is in pixels of the painting. Each place needs at least one building.

## A new islander or story

Both are in `src/content/people.ts`. A story has the find, the number of sets, the place where the mended find will stand, and two texts of at most 100 characters: what the islander asks and what they say when they get it. Each find belongs to one story at most. An islander needs a frame in `src/art/island-sprites.json` and a portrait in `public/art/people/<id>.webp`. Stories are told in rounds, one of each islander at a time, and one that asks for a find the player has not met yet waits. After the last story the islanders go on with the small favours in `FAVOURS`.

## A new season

Try its colours in `art-src/build_seasons.py`, then write them into the shader in `src/island/dye.ts` and add its name to `SEASONS` and `VEILS` there. Add the name also to `Look`, `LOOK_TEXT` and `YEAR` in `src/content/seasons.ts` and its weather to `AIR` in `src/island/scene.ts`. A dark one gets `dark` there. How its air and water move goes into `MOODS` in `src/island/living.ts`. TypeScript reports each table that still misses it.

## A new obstacle

The rule goes into `src/puzzle/rules.ts`, its first level and amount into `src/puzzle/levels.ts`, and its look and explanation into `src/ui/play.ts`. The careful player in `bot.ts` must understand it, because it decides how hard a level is.
