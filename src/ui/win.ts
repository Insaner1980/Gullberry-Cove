import type { Sound } from '../audio/audio.ts'
import { findUrl } from '../art/assets.ts'
import { shareOf, type Point } from '../content/island.ts'
import { OBJECTS } from '../content/objects.ts'
import { animalsAt, chapterOf, LOOK_TEXT, looksOf, PRESENT_EVERY } from '../content/seasons.ts'
import type { Scene } from '../island/scene.ts'
import { CHAPTER, newFind, PLACES } from '../puzzle/levels.ts'
import { coinsIn, levelPresent, unpack, type Goody } from '../save/presents.ts'
import { finishPlace, placeChoices, spotOf } from '../save/places.ts'
import { adjust, type Progress } from '../save/progress.ts'
import { settleWish, type Thanks } from '../save/wishes.ts'
import { buzz } from './buzz.ts'
import { focusOn, h, picture, plural } from './dom.ts'
import { coin, presentSteps, showCard, wait, wideButton } from './parts.ts'
import type { Result } from './play.ts'
import { placeButtons } from './places.ts'
import { crate, flyCoins, middleOf, tally, type Stage } from './rewards.ts'
import { quote, speaker, wishRow } from './wish.ts'

type Options = {
  progress: Progress; save: () => Promise<void>; scene: Scene; sound: Sound; calm: () => boolean; ending: HTMLElement; purse: HTMLElement
  /** Gives a check that is true as long as the player has not gone elsewhere. */
  begin: () => () => boolean
  /** Tells the camera how much room the card leaves. */
  frame: () => void
  goOn: () => Promise<void>
  /** Shows the coins without those that are still on their way. */
  drawPurse: (coming?: number) => void
  /** Puts everything on the island, except what is still a surprise. */
  populate: (surprises?: readonly string[]) => void
}

/** How close the camera goes to someone on the island, as the size of a place. */
const CLOSE = 0.08

/** What happens between the last set of a level and the next level: the island changes, an islander says thank you, a present is opened. */
export function createWin({ progress, save, scene, sound, calm, ending, purse, begin, frame, goOn, drawPurse, populate }: Options): (result: Result) => Promise<void> {
  const stage: Stage = { calm, cue: (name) => sound.cue(name) }
  const pause = (ms: number): Promise<void> => wait(calm() ? 0 : ms)
  /** The camera goes to one spot of the island, and light comes out of it. */
  async function visit([x, y]: Point, here: () => boolean, arrive: () => void): Promise<void> {
    const at = shareOf([x, y - 20])
    scene.look({ ...at, size: CLOSE }, 700)
    await pause(720)
    if (!here()) return
    arrive()
    const p = scene.toScreen(at.x, at.y)
    scene.burst(p.x, p.y, 44, 1.1)
  }
  async function thank({ who, words, coins, movesIn }: Thanks, coming: number, surprises: readonly string[], here: () => boolean): Promise<void> {
    await visit(who.at, here, () => populate(surprises))
    if (!here()) return
    sound.cue('reveal')
    await pause(350)
    if (!here()) return
    const earned = h('p', { class: 'earned' }, coin(), tally(coins, stage))
    await new Promise<void>((done) => {
      showCard(ending, `${who.name} says thank you`, calm(), speaker(who, movesIn ? `${who.name} is back!` : 'Thank you!'), quote(words), earned, wideButton('You’re welcome', 'primary', done))
    })
    void flyCoins(middleOf(earned), purse, 5, stage, () => drawPurse(coming))
    ending.replaceChildren()
  }

  return async function celebrate({ level, earned, helped, finished }) {
    const here = begin()
    const place = PLACES[progress.place]!
    const season = LOOK_TEXT[looksOf(chapterOf(level)).fresh]
    const whole = level % CHAPTER === 0
    const present = level % PRESENT_EVERY === 0
    const animalsBefore = animalsAt(level).length
    // Everything is saved before the show, so closing the page now loses nothing.
    progress.level = level + 1
    finishPlace(progress)
    progress.losses = 0
    progress.ease = adjust(progress.ease, helped ? 'helped' : 'clean')
    progress.game = null
    const goodies: Goody[] = present ? levelPresent(level, progress.treats) : []
    unpack(progress, goodies)
    const thanks = settleWish(progress)
    await save()
    await finished
    if (!here()) return
    const animal = animalsAt(progress.level)[animalsBefore]
    if (animal) goodies.push({ kind: 'animal', animal })
    /** What the present brings to the island, and where. */
    const arrivals = goodies.flatMap((g) => (g.kind === 'animal' ? [{ sprite: g.animal.id, at: g.animal.at }] : g.kind === 'treat' ? [{ sprite: g.treat.id, at: spotOf(g.treat, progress.spots) }] : []))
    const surprises = arrivals.map((a) => a.sprite)

    sound.cue('reveal')
    buzz('win')
    scene.finish(place)
    await pause(800)
    if (!here()) return
    // Start the two previews while the card is still waiting for the celebration.
    const comes = LOOK_TEXT[looksOf(chapterOf(progress.level)).fresh].name
    const choices = placeChoices(progress)
    const goTo = (index: number): void => { progress.place = index; save(); void goOn() }
    const go = choices.length === 1 ? [wideButton(`Next: level ${progress.level}`, 'primary', () => goTo(choices[0]!))]
      : [h('p', { class: 'where-next', text: whole ? `${comes} begins. Where first?` : `Level ${progress.level}: where next?` }), placeButtons(choices, progress.level, goTo)]
    sound.cue('win')
    if (whole) { scene.lookAtAll(); scene.bloom({ x: 0.5, y: 0.5 }, 1.2) }
    for (let i = 0; i < (whole ? 10 : 4); i++) setTimeout(() => { if (here()) scene.burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.1 + Math.random() * 0.3), 40, 1.5) }, i * 240)
    // An islander who waits to say thank you makes the show longer, so it starts earlier.
    await pause(whole ? 2200 : thanks ? 350 : 900)
    if (!here()) return
    if (thanks) {
      await thank(thanks, coinsIn(goodies), surprises, here)
      if (!here()) return
      if (whole) scene.lookAtAll()
      else scene.look(place)
    }

    const fresh = newFind(progress.level)
    const steps = level % PRESENT_EVERY || PRESENT_EVERY
    const news = present ? null
      : fresh ? h('div', { class: 'arrival' }, picture(findUrl(fresh)), h('p', {}, h('b', { text: 'New find' }), h('span', { text: OBJECTS[fresh]!.name })))
        : h('p', { text: `${plural(PRESENT_EVERY - steps, 'more win')} for a present` })
    const rest = [news, wishRow(progress), ...go].filter((n) => n !== null)
    const row = presentSteps(steps, PRESENT_EVERY)
    row.children[steps - 1]!.classList.add('newest')
    const opened = (): void => {
      row.remove()
      box!.after(...rest)
      focusOn(go.at(-1)!.querySelector<HTMLElement>('.place-choice') ?? go[0]!)
      populate()
      frame()
      if (arrivals[0]) void visit(arrivals.at(-1)!.at, here, () => { if (animal) sound.cue('chirp') })
    }
    const box = present ? crate(goodies, purse, stage, opened, drawPurse) : null
    showCard(ending, 'Level finished', calm(),
      h('div', { class: 'win-head' }, h('h2', { text: whole ? season.all : `${place.name}: ${season.place}!` }), h('p', { class: 'earned' }, coin(), tally(earned, stage))),
      row, ...(box ? [box] : rest))
  }
}
