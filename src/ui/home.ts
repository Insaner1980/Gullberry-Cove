import type { Cue } from '../audio/audio.ts'
import { findUrl } from '../art/assets.ts'
import { OBJECTS } from '../content/objects.ts'
import { focusOn, h, picture, plural } from './dom.ts'
import { icon } from './icons.ts'
import { openSheet, type Sheet } from './sheet.ts'
import { coin, presentSteps, showCard, sprite, wideButton } from './parts.ts'
import { crate } from './rewards.ts'
import { createWishChip, portrait, quote } from './wish.ts'
import { CHAPTER, FINDS, findsAt, levelOfFind, PLACES } from '../puzzle/levels.ts'
import { SET } from '../puzzle/rules.ts'
import { PEOPLE } from '../content/people.ts'
import { dayPresent, unpack } from '../save/presents.ts'
import { AS_NEW, today, WEEK, type Progress } from '../save/progress.ts'
import { toldBy } from '../save/wishes.ts'
import { animalsAt, chapterOf, LOOK_TEXT, looksOf, TREATS, type Treat } from '../content/seasons.ts'

const PRESENTS_FROM = 4

type Home = { element: HTMLElement; draw: () => void; offerPresent: () => void }
type Options = { progress: Progress; save: () => void; ending: HTMLElement; purse: HTMLElement; calm: () => boolean; play: () => void; place: (treat: Treat) => void; changed: () => void; cue: (name: Cue) => void }

type Card = { image: HTMLElement; name: string; note?: HTMLElement; asNew?: boolean; disabled?: boolean; run: () => void }
const card = ({ image, name, note, asNew = false, disabled = false, run }: Card): HTMLElement =>
  h('button', { type: 'button', class: `album-find ${asNew ? 'as-new' : ''}`, disabled, onclick: run }, image, h('b', { text: name }), note)
/** The place of one that is not there yet, and when it comes. */
const unknown = (when: string): HTMLElement => h('div', { class: 'album-find unknown' }, h('b', { text: '?' }), h('small', { text: when }))

/** The island itself: go on with the game, look at the finds and buy things for the island. */
export function createHome({ progress, save, ending, purse, calm, play, place, changed, cue }: Options): Home {
  const season = h('div', { class: 'sign teal season' })
  const actions = h('div', { class: 'home-actions' })
  const chip = createWishChip(progress, calm, () => cue('page'))
  const element = h('section', { class: 'home-screen', 'aria-label': 'Your island' }, h('div', { class: 'home-signs' }, season, chip.element), actions)

  function draw(): void {
    chip.draw()
    const chapter = chapterOf(progress.level)
    const done = progress.done.length
    season.replaceChildren(h('small', { text: 'Next season' }), h('b', { text: LOOK_TEXT[looksOf(chapter).fresh].name }),
      h('div', { class: 'dots', role: 'img', 'aria-label': `${done} of ${CHAPTER} places` }, ...Array.from({ length: CHAPTER }, (_, i) => h('i', { class: i < done ? 'done' : '' }))))
    const left = progress.game ? Math.ceil((progress.game.pile.lying.length + progress.game.pile.shelf.length) / SET) : 0
    const begun = progress.game !== null && progress.game.landed > 0
    actions.replaceChildren(
      h('button', { type: 'button', class: 'corner', onclick: openFinds }, icon('look'), h('span', { text: 'Finds' })),
      h('button', { type: 'button', class: 'plank primary play', onclick: play }, h('span', {}, h('b', { text: begun ? `Continue level ${progress.level}` : `Play level ${progress.level}` }), h('small', { text: begun ? `${plural(left, 'set')} left` : PLACES[progress.place]!.name }))),
      h('button', { type: 'button', class: `corner ${TREATS.some(canBuy) ? 'news' : ''}`, onclick: openShop }, icon('decorate'), h('span', { text: 'Shop' })))
  }
  const canBuy = (t: Treat): boolean => t.price <= progress.coins && !progress.treats.includes(t.id)

  function openFinds(): void {
    cue('page')
    const known = findsAt(progress.level)
    const animals = animalsAt(progress.level)
    openSheet({
      title: 'Finds', look: 'wide',
      content: [
        h('p', { class: 'quiet', text: `${known} of ${FINDS.length} found. New ones turn up as you play. Make ${AS_NEW} sets of a find to make it good as new.` }),
        h('div', { class: 'album' }, ...FINDS.map((id, i) => {
          if (i >= known) return unknown(`Level ${levelOfFind(i)}`)
          const find = OBJECTS[id]!, sets = progress.finds[id] ?? 0, asNew = sets >= AS_NEW
          const image = (): HTMLElement => picture(findUrl(id, asNew ? '-after' : ''))
          return card({ image: image(), name: find.name, note: h('small', { text: asNew ? 'Good as new' : `${sets} of ${AS_NEW}` }), asNew, run: () => openCloseUp(find, image()) })
        })),
        h('h3', { text: 'Islanders' }),
        h('div', { class: 'album' }, ...PEOPLE.map((who) => {
          const told = toldBy(who, progress.told)
          if (told.length === 0) return unknown('Not here yet')
          return card({ image: portrait(who.id), name: who.name, note: h('small', { text: `${told.length} of ${who.stories.length} stories` }), asNew: told.length === who.stories.length,
            run: () => openNote(who.name, portrait(who.id), h('p', { class: 'quiet', text: who.trade }), ...told.map((s) => quote(s.thanks))) })
        })),
        animals.length > 0 ? h('h3', { text: 'Animals' }) : null,
        h('div', { class: 'album' }, ...animals.map((a) => card({ image: sprite(a.id, 72), name: a.name, run: () => openCloseUp({ name: a.name, story: a.returns, fact: a.fact }, sprite(a.id, 150)) }))),
      ].filter((n) => n !== null),
    })
  }
  /** The story of one find or animal, and something good to know. */
  function openCloseUp({ name, story, fact }: { name: string; story: string; fact: string }, image: HTMLElement): void {
    openNote(name, image, h('p', { text: story }), h('p', {}, h('b', { text: 'Good to know: ' }), fact))
  }
  function openNote(title: string, ...content: HTMLElement[]): void {
    cue('page')
    openSheet({ title, look: 'note', content: [h('div', { class: 'close-up' }, ...content)] })
  }
  function openShop(): void {
    cue('page')
    const things = TREATS.map((t) => {
      const owned = progress.treats.includes(t.id)
      return card({ image: sprite(t.id, 72), name: t.name, note: owned ? h('small', { text: 'Move it' }) : h('small', { class: 'goods' }, coin(), String(t.price)), asNew: owned, disabled: !owned && t.price > progress.coins, run: () => {
        sheet.close()
        if (owned) { place(t); return }
        progress.coins -= t.price
        progress.treats.push(t.id)
        save()
        cue('coin')
        changed()
        draw()
        place(t)
      } })
    })
    const sheet: Sheet = openSheet({ title: 'For your island', look: 'wide', content: [h('p', { class: 'goods' }, coin(), String(progress.coins)), h('div', { class: 'album' }, ...things)] })
  }
  function offerPresent(): void {
    const day = today()
    if (progress.level < PRESENTS_FROM || progress.day >= day) return
    const goodies = dayPresent(progress.days)
    const row = presentSteps((progress.days % WEEK) + 1, WEEK)
    const thanks = wideButton('To my island', 'primary', () => ending.replaceChildren())
    const box = crate(goodies, purse, { calm, cue }, () => {
      progress.day = day
      progress.days++
      unpack(progress, goodies)
      save()
      box.after(thanks)
      focusOn(thanks)
      draw()
    }, changed)
    showCard(ending, 'A present for today', calm(), h('h2', { text: 'A present for today' }), row, box)
  }
  return { element, draw, offerPresent }
}
