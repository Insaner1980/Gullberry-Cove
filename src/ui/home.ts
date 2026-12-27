import type { Scene } from '../island/scene.ts'
import type { Cue } from '../audio/audio.ts'
import { findUrl } from '../art/assets.ts'
import { OBJECTS } from '../content/objects.ts'
import { focusOn, h, picture, plural } from './dom.ts'
import { icon } from './icons.ts'
import { openSheet, type Sheet } from './sheet.ts'
import { coin, presentSteps, showCard, sprite, wideButton } from './parts.ts'
import { crate } from './rewards.ts'
import { createWishChip, portrait, quote, wishTip } from './wish.ts'
import { CHAPTER, FINDS, findsAt, levelOfFind, PLACES } from '../puzzle/levels.ts'
import { SET } from '../puzzle/rules.ts'
import { PEOPLE } from '../content/people.ts'
import { dayPresent, unpack } from '../save/presents.ts'
import { AS_NEW, MEND_COINS, today, WEEK, type Progress } from '../save/progress.ts'
import { isGranted, toldBy } from '../save/wishes.ts'
import { awards } from '../save/records.ts'
import { createCoach } from './coach.ts'
import { openLogbook } from './logbook.ts'
import { chart, paintCottage, visitIsland } from './voyages.ts'
import { animalsAt, chapterOf, HAMMOCK, inPort, ISLES, LOOK_TEXT, looksOf, SHOP, TREATS, type Treat } from '../content/seasons.ts'

const PRESENTS_FROM = 4

type Home = { tips: () => void; point: () => void; tapped: (id: string) => void; element: HTMLElement; draw: () => void; offerPresent: () => void; openShop: () => void; chart: () => void }
type Options = { scene: Scene; progress: Progress; save: () => void; ending: HTMLElement; purse: HTMLElement; calm: () => boolean; play: () => void; challenge: () => void; place: (treat: Treat) => void; changed: () => void; cue: (name: Cue) => void }

type Card = { image: HTMLElement; name: string; note?: HTMLElement; asNew?: boolean; disabled?: boolean; run: () => void }
const card = ({ image, name, note, asNew = false, disabled = false, run }: Card): HTMLElement =>
  h('button', { type: 'button', class: `album-find ${asNew ? 'as-new' : ''}`, disabled, onclick: run }, image, h('b', { text: name }), note)
/** The place of one that is not there yet, and when it comes. */
const unknown = (when: string): HTMLElement => h('div', { class: 'album-find unknown' }, h('b', { text: '?' }), h('small', { text: when }))

/** The island itself: go on with the game, look at the finds and buy things for the island. */
export function createHome({ scene, progress, save, ending, purse, calm, play, challenge, place, changed, cue }: Options): Home {
  const coach = createCoach(progress, save, calm)
  const season = h('div', { class: 'sign teal season' })
  const actions = h('div', { class: 'home-actions' })
  const chip = createWishChip(progress, calm, () => cue('page'))
  const voyage = { scene, progress, save, cue, changed: () => { changed(); draw() } }
  const route = h('button', { type: 'button', class: 'chart-button', 'aria-label': 'Map. Sea chart and island trips', onclick: () => chart(voyage) }, sprite('chart', 29), h('span', { text: 'Map' }))
  const book = h('button', { type: 'button', class: 'logbook-button', title: 'Daily challenge, records and awards',
    onclick: () => openLogbook({ ...voyage, challenge }) }, icon('trophy'), h('span', { text: 'Daily' }))
  const element = h('section', { class: 'home-screen', 'aria-label': 'Your island' }, h('div', { class: 'home-signs' }, season, chip.element), route, book, coach.element, actions)

  element.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('.chart-button, .logbook-button, .wish-chip, .corner.pip-light')) coach.show()
  })

  // Follow the same on-screen positions as island taps, including after a pan.
  const ring = h('span', { class: 'island-ring', 'aria-hidden': 'true' })
  let marked = ''
  function mark(id: string): void {
    marked = id
    coach.element.querySelector('.pip-note')!.append(ring)
  }
  function tapped(id: string): void {
    if (ring.isConnected && id === marked) coach.show()
  }
  function point(): void {
    if (!ring.isConnected || element.inert) return
    const spot = scene.tipSpot(marked)
    if (!spot) { ring.hidden = true; ring.style.transform = ''; return }
    let edge = 0
    let x = Math.round(spot.x)
    if (spot.x < 0) { edge = 1; x = 22 }
    if (spot.x > innerWidth) { edge = -1; x = innerWidth - 22 }
    const y = edge ? Math.round(innerHeight / 2) : Math.round(spot.y)
    const size = Math.max(44, Math.ceil(spot.box) + 6) + 'px'
    const transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${edge * 90}deg)`
    if (ring.style.transform === transform && ring.style.width === size) return
    // A control can cover the shore on a short phone. Never point at that control.
    const hit = document.elementFromPoint(x, y)
    ring.hidden = !!hit?.closest('.home-actions button, .level-tools button, .home-signs button, .chart-button, .logbook-button')
    ring.classList.toggle('at-edge', !!edge)
    ring.classList.toggle('lower', y > innerHeight * 0.62)
    ring.style.width = size
    ring.style.transform = transform
  }

  function tips(): void {
    coach.show()
    if (!progress.settings.tips) return
    const { level, seen } = progress
    // Keep the first hint about tapping houses on its own.
    if (level >= 3 && !seen.includes('island')) return
    if (suggestReward(level)) return
    if (level > 1 && coach.suggest('records', 'Tap Daily for today’s challenge, your best scores and awards.', book, 'logbook')) return
    if (progress.wish && coach.suggest('wish', wishTip(progress.wish), chip.element, 'wish-island')) return
    if (level > 1 && coach.suggest('saving', 'Your last move is saved. Return here to continue.')) return
    suggestIsland(level)
  }

  function suggestReward(level: number): boolean {
    const wish = progress.wish
    if (wish && wish.made > 0 && coach.suggest('wish', wishTip(wish), isGranted(wish) ? actions.querySelector('.play') : chip.element, 'wish-progress')) return true
    if (awards(progress).some((a) => a.ready) && coach.suggest('records', 'Tap Daily, then Awards to collect your prize.', book, 'collect')) return true
    const island = ISLES.find((i) => level > i.wins && !progress.voyages.includes(i.id))
    if (!island) return false
    return coach.invite('trip-' + island.id, `Bring the ${island.family.toLowerCase()} home!`, `Visit ${island.name}`, () => {
      focusOn(route)
      cue('splash')
      visitIsland(island, voyage)
    })
  }

  function suggestIsland(level: number): void {
    if (inPort(level) && coach.suggest('secrets', 'The trading boat is in port!', null, 'boat', 'merchant')) return
    const treasure = level % 3 ? 'pearl' : 'message'
    if (level > 1 && progress.beachLevel !== level && coach.suggest('secrets', 'Tap the ' + (treasure === 'pearl' ? 'shell' : 'bottle') + ' on the beach for 5 coins.', null, 'shore', treasure)) return mark(treasure)
    if (progress.told['rosa'] && coach.suggest('secrets', 'Tap Rosa’s radio to change the music.', null, 'radio', 'radio')) return mark(findUrl('radio', '-after'))
    suggestDecoration(level)
  }

  function suggestDecoration(level: number): void {
    if ((level > CHAPTER || progress.done.includes(5)) && coach.suggest('decorating', 'Try Cottage colours in Shop.', actions.lastElementChild, 'cottage', 'rose')) return
    if (level > CHAPTER && coach.suggest('secrets', 'Tap the lighthouse to hear its horn.', null, 'beam')) return mark('lighthouse')
    if (progress.treats[0] && coach.suggest('decorating', 'Tap a decoration to move it.', null, 'move')) mark(progress.treats[0])
  }

  function draw(): void {
    chip.draw()
    const prizes = awards(progress).filter((a) => a.ready).length
    book.classList.toggle('ready', prizes > 0)
    book.dataset['prizes'] = String(prizes)
    book.setAttribute('aria-label', 'Logbook. Daily challenge, records and awards' + (prizes ? `. ${plural(prizes, 'award')} ready` : ''))
    const chapter = chapterOf(progress.level)
    const done = progress.done.length
    season.replaceChildren(h('small', { text: 'Next season' }), h('b', { text: LOOK_TEXT[looksOf(chapter).fresh].name }),
      h('div', { class: 'dots', role: 'img', 'aria-label': `${done} of ${CHAPTER} places` }, ...Array.from({ length: CHAPTER }, (_, i) => h('i', { class: i < done ? 'done' : '' }))))
    const left = progress.game ? (progress.game.pile.lying.length + progress.game.pile.shelf.length) / SET : 0
    const begun = progress.game !== null && (progress.game.landed > 0 || progress.game.pile.shelf.length > 0)
    actions.replaceChildren(
      h('button', { type: 'button', class: 'corner', onclick: openFinds }, icon('look'), h('span', { text: 'Finds' })),
      h('button', { type: 'button', class: 'plank primary play', onclick: play }, h('span', {}, h('b', { text: begun ? `Continue level ${progress.level}` : `Play level ${progress.level}` }), h('small', { text: begun ? `${plural(left, 'set')} left` : PLACES[progress.place]!.name }))),
      h('button', { type: 'button', class: 'corner', onclick: openShop }, icon('decorate'), h('span', { text: 'Shop' })))
  }

  function openFinds(): void {
    cue('page')
    const known = findsAt(progress.level)
    const animals = animalsAt(progress.level)
    openSheet({
      title: 'Finds', look: 'wide',
      content: [
        h('p', { class: 'quiet', text: `${known} of ${FINDS.length} unlocked. Match ${AS_NEW} sets of an item to restore it and earn ${MEND_COINS} coins.` }),
        h('div', { class: 'album' }, ...FINDS.map((id, i) => {
          if (i >= known) return unknown(`Level ${levelOfFind(i)}`)
          const find = OBJECTS[id]!, sets = progress.finds[id] ?? 0, asNew = sets >= AS_NEW
          const image = (): HTMLElement => picture(findUrl(id, asNew ? '-after' : ''))
          return card({ image: image(), name: find.name, note: h('small', { text: asNew ? 'Good as new' : `${sets} of ${AS_NEW}` }), asNew, run: () => openCloseUp(find, image()) })
        })),
        wideButton('Map and postcards', 'plain', () => chart(voyage)),
        h('h3', { text: 'Islanders' }),
        h('div', { class: 'album' }, ...PEOPLE.map((who) => {
          const told = toldBy(who, progress.told)
          if (told.length === 0) return unknown('Not here yet')
          return card({ image: portrait(who.id), name: who.name, note: h('small', { text: `${told.length} of ${who.stories.length} stories` }), asNew: told.length === who.stories.length,
            run: () => openNote(who.name, portrait(who.id), h('p', { class: 'quiet', text: who.trade }), ...told.map((s) => quote(s.thanks))) })
        })),
        animals.length > 0 ? h('h3', { text: 'Animals' }) : null,
        ...ISLES.filter((i) => progress.voyages.includes(i.id)).map((i) => h('p', { class: 'islet-line' }, sprite(i.animal, 58), i.family + ' from ' + i.name)),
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
    const merchant = inPort(progress.level) && !progress.treats.includes(HAMMOCK.id)
    const stock = [...SHOP, ...TREATS.slice(SHOP.length).filter((t) => progress.treats.includes(t.id))]
    if (merchant) stock.unshift(HAMMOCK)
    const things = stock.map((t) => {
      const owned = 'reward' in t || progress.treats.includes(t.id)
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
    const sheet: Sheet = openSheet({ title: 'For your island', look: 'wide', content: [
      h('p', { class: 'goods' }, coin(), String(progress.coins)),
      ...(progress.level > CHAPTER || progress.done.includes(5) ? [wideButton('Cottage colours', 'plain', () => paintCottage(voyage))] : []),
      ...(merchant ? [h('p', { class: 'islet-line' }, sprite('merchant', 56), 'The trading boat is here with a sailcloth hammock!')] : []),
      h('div', { class: 'album' }, ...things),
    ] })
  }
  function offerPresent(): void {
    const day = today()
    if (progress.level < PRESENTS_FROM || progress.day >= day) return
    const goodies = dayPresent(progress.days)
    const row = presentSteps((progress.days % WEEK) + 1, WEEK)
    const thanks = wideButton('To my island', 'primary', () => { ending.replaceChildren(); tips() })
    const box = crate(goodies, purse, { calm, cue }, () => {
      progress.day = today()
      progress.days++
      unpack(progress, goodies)
      save()
      box.after(thanks)
      focusOn(thanks)
      draw()
    }, changed)
    showCard(ending, 'A present for today', calm(), h('h2', { text: 'A present for today' }), row, box)
  }
  return { element, tips, point, tapped, draw, offerPresent, openShop, chart: () => chart(voyage) }
}
