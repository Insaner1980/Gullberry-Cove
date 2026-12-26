import { findUrl, heldUrl, hold, UI_URL } from '../art/assets.ts'
import type { Sound } from '../audio/audio.ts'
import { OBJECTS } from '../content/objects.ts'
import { announce, h, picture, plural } from './dom.ts'
import { buzz } from './buzz.ts'
import { Guide } from './guide.ts'
import { HELPERS, helpersAt } from './helpers.ts'
import { icon } from './icons.ts'
import { coin, showCard, sprite, vanish, wait, wideButton } from './parts.ts'
import { COACHED, FINDS, hintAfter, moodOf, PLACES, type Level, type Mood, type Place } from '../puzzle/levels.ts'
import { GIFT, Pile, pickOne, SET, SHELF, type Tile, type Wrap } from '../puzzle/rules.ts'
import type { Platform } from '../platform/platform.ts'
import { AS_NEW, MEND_COINS, rescuePrice, type Game, type Helper, type Progress } from '../save/progress.ts'
import type { Spot } from '../island/camera.ts'
import type { Openings, Scene } from '../island/scene.ts'
import { isGranted, type Wish } from '../save/wishes.ts'
import { centreOf, flyCoins, middleOf, showMended, type Stage } from './rewards.ts'
import { createWishChip, portraitUrl } from './wish.ts'

const LESSONS = ['Find three of the same!', 'Find three of the same. Dark ones are covered.', 'Three presents give you a helper.', 'Be quick for a combo: more coins!']
/** Shown the first time an obstacle turns up. */
const OBSTACLES = {
  parcel: 'Parcels open when nothing lies on them.',
  rope: 'Make a set to loosen the ropes.',
  gull: 'The gull takes one place. Make sets and it flies away.',
  ice: 'Ice melts when you make a set with a find from beside it.',
  lock: 'Find the golden key. It opens all the locks.',
  tide: 'The tide covers the lowest row for a few moves.',
}
/** Pictures of what holds a find, and how a screen reader names it. */
const WRAP_ART: Partial<Record<Wrap, string>> = { ice: UI_URL.ice, lock: UI_URL.lock, key: UI_URL.key }
const WRAP_NAME: Partial<Record<Wrap, string>> = { rope: ', tied with rope', ice: ', frozen', lock: ', locked', key: ', with the golden key' }
const KEY_MS = 520
const MOOD_NAME: Record<Mood, string> = { normal: '', hard: 'Hard', storm: 'Very hard' }
const COIN_TIMES: Record<Mood, number> = { normal: 1, hard: 2, storm: 3 }
const CHEERS = ['', '', 'Nice!', 'Great!', 'Wonderful!', 'Unstoppable!']
const COMBO_MS = 7000
const COMBO_MAX = 5
/** How long a find flies to the shelf, and how thick a tile is, as a share of its side. The style sheet gets both from here. */
const FLY_MS = 280
const THICK = 0.055
const NEARLY = 3
/** The size of the area that one set changes, as a share of its place. */
const BLOOM = 0.5
/** The share of an upright screen that a card after a win leaves free, before it is there, and the least that is counted on. */
const ABOVE_CARD = 0.42
const STRIP = 50
/** Within this distance from the edge of the box the island can show through its round corners. */
const RIM = 20

export type Result = { level: number; earned: number; helped: boolean; finished: Promise<void> }
type Options = { root: HTMLElement; scene: Scene; sound: Sound; platform: Platform; calm: () => boolean; progress: Progress; save: () => void; tools: HTMLElement; purse: HTMLElement; ending: HTMLElement; won: (result: Result) => void; lost: () => void
  active: (on: boolean) => void }
type Play = { fetchFaces: (level: Level) => Promise<void>; start: (level: Level, saved: Game | null) => Promise<void>; stop: () => void; resize: () => void; /** Tells the island which part of the screen is open now. */ frame: () => void; drawPurse: (coming?: number) => void }

/** The pile, the shelf and everything that happens between the first tap and the end of a level. */
export function createPlay({ root, scene, sound, platform, calm, progress, save, tools, purse, ending, won, lost, active }: Options): Play {
  const title = h('div', { class: 'sign teal level-title' })
  const notice = h('p', { class: 'sign cream notice' })
  const board = h('div', { class: 'board' })
  const slots = Array.from({ length: SHELF }, () => h('span', { class: 'slot' }))
  const shelf = h('div', { class: 'tray-shelf' }, ...slots)
  const helperRow = h('div', { class: 'helpers' })
  const combo = h('div', { class: 'combo', hidden: true })
  const table = h('div', { class: 'table', role: 'group', 'aria-label': 'Pile of finds' })
  const water = h('div', { class: 'tide', 'aria-hidden': 'true' }, h('i'))
  const tideText = h('span')
  const tideCount = h('p', { class: 'tide-count' }, icon('wave'), tideText)
  let wasHigh = false
  const overlay = h('div', { class: 'flights', 'aria-hidden': 'true' })
  const guide = new Guide(overlay, calm)
  const chip = createWishChip(progress, calm, () => sound.cue('page'))
  const stage: Stage = { calm, cue: (name) => sound.cue(name) }
  table.style.setProperty('--fly', `${FLY_MS}ms`)
  root.append(h('div', { class: 'level' }, h('header', { class: 'level-hud' }, title, notice, tools), chip.element, board, h('footer', { class: 'level-foot' }, helperRow, shelf)), table, combo, overlay)

  let level: Level = { level: 1, tiles: [], gull: 0, tide: 0, rate: 1 }
  let place: Place = PLACES[0]!
  let mood: Mood = 'normal'
  let pile = new Pile(level)
  let nodes = new Map<number, HTMLButtonElement>()
  /** What stands on the shelf on screen. A finished set stays a moment longer than in the rules. */
  let shown: Tile[] = []
  const leaving = new Set<Tile>()
  let columns = 1
  let rows = 1
  let playing = false
  const setPlaying = (on: boolean): void => { playing = on; board.setAttribute('aria-busy', String(!on)); active(on) }
  let rescues = 0
  let helped = false
  let sets = 0
  /** Sets made, and those whose light has reached the island. */
  let made = 0
  let landed = 0
  let chain = 0
  let chainUntil = 0
  let earned = 0
  let round = 0
  /** The moment of a mended find, for which the end of a level waits. */
  let mending: Promise<void> = Promise.resolve()
  let idle: ReturnType<typeof setTimeout> | undefined
  let chainTimer: ReturnType<typeof setTimeout> | undefined

  function drawPurse(coming = 0): void { purse.replaceChildren(coin(), h('b', { text: String(progress.coins - coming) })) }
  const buttons = new Map<Helper, HTMLButtonElement>()
  function drawHelpers(): void {
    for (const [name, button] of buttons) {
      const { name: label, price } = HELPERS[name]
      const left = progress.helpers[name]
      const disabled = !playing || (left === 0 && progress.coins < price) || (name === 'undo' && !pile.canUndo)
      if (button.disabled !== disabled) button.disabled = disabled
      const text = `${label}, ${left > 0 ? `${left} left` : `costs ${plural(price, 'coin')}`}`
      if (button.ariaLabel === text) continue
      button.ariaLabel = text
      button.lastElementChild!.replaceChildren(...(left > 0 ? [String(left)] : [coin(), String(price)]))
    }
  }
  function tell(text: string): void {
    // The words stay in place when they are hidden, so the board keeps its size.
    if (text) notice.textContent = text
    notice.classList.toggle('empty', text === '')
    if (text) { announce(text); if (!calm()) notice.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 260 }) }
  }

  const nameOf = (tile: Tile, secret: boolean): string => (secret ? 'Parcel' : tile.kind === GIFT ? 'Present' : OBJECTS[tile.kind]!.name)
  const faceOf = (kind: string): string => (kind === GIFT ? UI_URL.closedCrate : findUrl(kind))

  /** Every move is saved, so the level goes on from the same tile another day. */
  function keep(): void {
    progress.game = { level: level.level, pile: pile.snapshot(), sets, landed: made, earned, rescues, helped }
    save()
  }

  function measureBoard() {
    const area = board.getBoundingClientRect()
    const places = slots.map((slot) => slot.getBoundingClientRect())
    const side = Math.min((area.width - 36) / columns, (area.height * 0.83) / (rows + 0.2), 118)
    const left = area.left + (area.width - side * columns) / 2
    const top = area.top + (area.height - side * rows) / 2 + area.height * 0.02
    table.style.setProperty('--tile', `${side}px`)
    table.style.setProperty('--thick', `${side * THICK}px`)
    combo.style.setProperty('--box-top', `${area.top}px`)
    if (pile.tide > 0) {
      const shore = top + (pile.shore * side) / 2 - side * 0.12
      water.style.cssText = `left:${area.left + 10}px;top:${shore}px;width:${area.width - 20}px;height:${area.bottom - 8 - shore}px`
      tideCount.style.cssText = `left:${area.left + area.width / 2}px;top:${area.bottom}px`
    }
    return { places, side, left, top }
  }
  let layout: ReturnType<typeof measureBoard>
  function arrange(resized = false): void {
    if (resized) layout = measureBoard()
    const { places, side, left, top } = layout
    for (const [id, node] of nodes) {
      const tile = pile.tiles[id]!
      const spot = shown.indexOf(tile)
      const secret = pile.isSecret(tile)
      if (node.classList.contains('secret') && !secret && !calm()) node.firstElementChild!.animate([{ transform: 'rotateY(90deg)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 340 })
      node.classList.toggle('secret', secret)
      dress(node, tile)
      let label: string
      if (spot >= 0) {
        if (resized || node.style.zIndex !== String(2000 + spot)) {
          const slot = places[Math.min(spot, SHELF - 1)]!
          node.style.transform = `translate(${slot.left + (slot.width - side) / 2}px, ${slot.top + (slot.height - side) / 2}px) scale(${(slot.width - 4) / side})`
          node.style.zIndex = String(2000 + spot)
          node.classList.remove('covered')
          node.classList.add('shelved')
        }
        label = `${nameOf(tile, secret)}, on the shelf`
      } else {
        const open = pile.isOpen(tile)
        if (resized || node.classList.contains('shelved')) {
          node.style.transform = `translate(${left + (tile.x * side) / 2}px, ${top + (tile.y * side) / 2 - tile.z * side * THICK}px)`
          node.style.zIndex = String(tile.z * 100 + tile.y)
          node.classList.remove('shelved')
        }
        node.classList.toggle('covered', !open)
        label = `${nameOf(tile, secret)}${tile.wrap ? WRAP_NAME[tile.wrap] ?? '' : ''}${pile.isWet(tile) ? ', under water' : open ? '' : ', covered'}`
      }
      if (node.getAttribute('aria-label') !== label) node.setAttribute('aria-label', label)
    }
    drawGull()
    drawTide()
    shelf.classList.toggle('danger', playing && pile.shelf.length >= pile.places - 2)
    shelf.classList.toggle('last', playing && pile.shelf.length >= pile.places - 1)
  }
  function dress(node: HTMLElement, tile: Tile): void {
    const was = node.dataset['wrap']
    if (was === tile.wrap) return
    const face = node.firstElementChild!
    const old = face.querySelector<HTMLElement>('.wrap-art')
    if (tile.wrap) node.dataset['wrap'] = tile.wrap
    else delete node.dataset['wrap']
    const art = tile.wrap && WRAP_ART[tile.wrap]
    if (art) face.append(picture(art, `wrap-art ${tile.wrap}`))
    if (!old) return
    if (calm() || was === 'key') { old.remove(); return }
    // The lock waits for the key to arrive.
    void vanish(old, was === 'lock'
      ? [{ transform: 'none' }, { transform: 'rotate(-14deg) scale(1.15)', offset: 0.3 }, { transform: 'translateY(70%) rotate(30deg)', opacity: 0 }]
      : [{ transform: 'none', filter: 'brightness(1.6)' }, { transform: 'scale(1.12)', opacity: 0.8, offset: 0.35 }, { transform: 'translateY(16%) scale(.9)', opacity: 0 }],
    { duration: 460, delay: was === 'lock' ? KEY_MS : 0, fill: 'both' })
  }
  /** Sounds and light for what a move sets free. Call it before the tiles are drawn anew. */
  function release(freed: readonly Tile[], by: readonly Tile[]): void {
    const wrapOf = (t: Tile): string | undefined => nodes.get(t.id)?.dataset['wrap']
    const middle = (t: Tile): Spot => middleOf(nodes.get(t.id)!)
    if (freed.some((t) => wrapOf(t) === 'rope')) sound.cue('bench')
    const melted = freed.filter((t) => wrapOf(t) === 'ice')
    if (melted.length > 0) sound.cue('thaw')
    for (const t of melted) { const at = middle(t); scene.burst(at.x, at.y, 8, 0.5) }
    const locks = freed.filter((t) => wrapOf(t) === 'lock')
    if (locks.length > 0) sound.cue('unlock')
    const key = by.find((t) => wrapOf(t) === 'key')
    if (!key || calm()) return
    const from = middle(key)
    for (const t of locks) {
      const to = middle(t)
      const flying = picture(UI_URL.key, 'flying-key')
      overlay.append(flying)
      void vanish(flying, [{ transform: `translate(${from.x}px, ${from.y}px) scale(.7)` }, { transform: `translate(${(from.x + to.x) / 2}px, ${Math.min(from.y, to.y) - 60}px) scale(1.2) rotate(-40deg)`, offset: 0.5 }, { transform: `translate(${to.x}px, ${to.y}px) scale(.6) rotate(45deg)` }],
        { duration: KEY_MS, easing: 'ease-in-out' })
    }
  }
  function drawTide(): void {
    const { hasTide, isHigh, turnsIn } = pile
    water.hidden = tideCount.hidden = !hasTide
    if (hasTide) {
      const text = isHigh ? `Water falls in ${turnsIn}` : `High water in ${turnsIn}`
      if (tideText.textContent !== text) tideText.textContent = text
    }
    water.classList.toggle('high', isHigh)
    if (playing && hasTide && wasHigh !== isHigh) sound.cue('tide')
    wasHigh = isHigh
  }
  /** The gull sits on the last place and shows how many sets it still waits for. */
  function drawGull(): void {
    const slot = slots[SHELF - 1]!
    const sitting = slot.querySelector('.gull')
    if (pile.gull > 0) {
      const label = `The gull leaves after ${plural(pile.gull, 'more set')}`
      if (sitting) {
        sitting.setAttribute('aria-label', label)
        sitting.querySelector('b')!.textContent = String(pile.gull)
      } else slot.append(h('span', { class: 'gull', role: 'img', 'aria-label': label }, sprite('gull', 56), h('b', { class: 'helper-count', text: String(pile.gull) })))
    } else if (sitting) {
      sitting.remove()
      if (!playing || calm()) return
      const from = slot.getBoundingClientRect()
      const bird = h('span', { class: 'flying-gull' }, sprite('gull-fly', 84))
      overlay.append(bird)
      sound.cue('chirp')
      void vanish(bird, [{ transform: `translate(${from.left}px, ${from.top - 20}px)` }, { transform: `translate(${from.left + 120}px, ${from.top - 260}px) rotate(-12deg)` }, { transform: `translate(${innerWidth + 100}px, -120px) rotate(-18deg)` }], { duration: 1500, easing: 'ease-in' })
    }
  }

  function stop(): void {
    round++
    setPlaying(false)
    stopCoaching()
    clearTimeout(chainTimer)
    combo.hidden = true
    overlay.replaceChildren()
  }

  /** Fetches every picture of a level. It must be done before `start`, so no tile is ever blank. */
  const fetchFaces = async (next: Level): Promise<void> => {
    const { wish } = progress
    const urls = new Set(next.tiles.map((t) => faceOf(t.kind)))
    for (const tile of next.tiles) {
      const art = tile.wrap && WRAP_ART[tile.wrap]
      if (art) urls.add(art)
    }
    if (wish) urls.add(portraitUrl(wish.who)).add(findUrl(wish.find))
    await Promise.all([...urls].map(hold))
  }
  /** The picture is unpacked together with its tile. Otherwise a slow phone shows blank tiles first and paints them all twice. */
  function faceFor({ kind }: Tile): HTMLImageElement {
    const face = picture(faceOf(kind))
    face.decoding = 'sync'
    return face
  }
  function mark(node: HTMLElement, { kind }: Tile): void {
    node.dataset['kind'] = kind
    node.classList.toggle('gift', kind === GIFT)
    node.classList.toggle('wished', kind === progress.wish?.find && !isGranted(progress.wish))
  }

  async function start(next: Level, saved: Game | null): Promise<void> {
    stop()
    const mine = round
    level = next
    place = PLACES[progress.place]!
    mood = moodOf(level.level)
    pile = saved ? Pile.restore(saved.pile) : new Pile(level)
    shown = [...pile.shelf]
    leaving.clear()
    columns = Math.max(...pile.tiles.map((t) => t.x + 2)) / 2
    rows = Math.max(...pile.tiles.map((t) => t.y + 2)) / 2
    sets = saved?.sets ?? pile.setsLeft
    made = landed = saved?.landed ?? 0
    earned = saved?.earned ?? 0
    rescues = saved?.rescues ?? 0
    helped = saved?.helped ?? false
    chain = chainUntil = 0
    table.classList.remove('gone')
    root.classList.remove('won')
    title.replaceChildren(h('b', { text: place.name }), h('small', {}, h('span', { class: 'level-word', text: 'Level ' }), String(level.level), MOOD_NAME[mood] ? h('span', { class: `mood ${mood}`, text: MOOD_NAME[mood] }) : null))
    notice.textContent = ''
    tell(lesson())
    drawPurse()
    sound.prepare([...new Set(pile.tiles.map((t) => t.kind).filter((k) => k !== GIFT))])
    for (let i = 0; i < landed; i++) scene.settle(scene.spot(place, i, sets), place.size * BLOOM)
    nodes = new Map(pile.tiles.filter((t) => pile.lying.has(t.id) || shown.includes(t)).map((tile) => [tile.id, h('button', { type: 'button', class: 'tile', 'data-id': tile.id }, h('span', { class: 'face' }, faceFor(tile)))]))
    for (const [id, node] of nodes) mark(node, pile.tiles[id]!)
    table.replaceChildren(...nodes.values(), water, tideCount)
    chip.draw()
    buttons.clear()
    for (const name of helpersAt(level.level)) {
      const helper = HELPERS[name]
      buttons.set(name, h('button', { type: 'button', class: `helper ${name}`, onclick: () => useHelper(name) },
        icon(name), h('span', { class: 'helper-name', text: helper.name }), h('b', { class: 'helper-count' })))
    }
    helperRow.replaceChildren(...buttons.values())
    drawHelpers()
    resize(1500)
    keep()
    if (!calm()) {
      const layers = Math.max(...pile.tiles.map((t) => t.z)) + 1
      const pause = Math.min(170, 700 / layers)
      const lying = pile.rest()
      const fall = (tile: Tile): void => {
        const node = nodes.get(tile.id)!
        node.classList.remove('to-come')
        node.firstElementChild!.animate([{ transform: `translateY(-${innerHeight * 0.7}px) rotate(${(tile.id % 5) * 8 - 16}deg)`, opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }],
          { duration: 420, delay: (tile.x + tile.y) * 14, fill: 'backwards', easing: 'cubic-bezier(.3,.7,.4,1)' })
      }
      // A slow phone paints each tile for 8 ms. If it gets them all at once, the box stays empty for a second.
      for (const tile of lying) nodes.get(tile.id)!.classList.add('to-come')
      for (let z = 0; z < layers; z++) {
        const drop = (): void => { if (mine === round) lying.filter((t) => t.z === z).forEach(fall) }
        if (z === 0) drop()
        else setTimeout(drop, z * pause)
        setTimeout(() => { if (mine === round) sound.cue('place') }, 330 + z * pause)
      }
      await wait(420 + layers * pause)
      if (mine !== round) return
    }
    setPlaying(true)
    drawHelpers()
    stirred()
    // The game was closed on a full shelf.
    if (pile.full) void lose()
  }
  /** What to say at the start: how to play at first, later only what is new. */
  function lesson(): string {
    const early = LESSONS[level.level - 1]
    if (early) return early
    const fresh = (Object.keys(OBSTACLES) as (keyof typeof OBSTACLES)[]).find((o) => !progress.seen.includes(o) && (o === 'gull' ? pile.gull > 0 : o === 'tide' ? pile.hasTide : pile.tiles.some((t) => t.wrap === o)))
    if (!fresh) return ''
    progress.seen.push(fresh)
    return OBSTACLES[fresh]
  }

  function tap(tile: Tile): void {
    if (!playing || shown.includes(tile)) return
    const result = pile.pick(tile)
    if (!result.ok) {
      sound.cue('reject')
      const why = pile.isWet(tile) ? 'tide' : tile.wrap
      if (why && why !== 'key' && result.blockers.length === 0) tell(OBSTACLES[why])
      if (!calm()) {
        nodes.get(tile.id)?.firstElementChild?.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 200 })
        for (const b of result.blockers) nodes.get(b.id)?.firstElementChild?.animate([{ transform: 'none', filter: 'none' }, { transform: 'translateY(-9px)', filter: 'brightness(1.2)' }, { transform: 'none', filter: 'none' }], { duration: 380 })
      }
      stirred()
      return
    }
    scene.tileTapped()
    const last = shown.findLastIndex((t) => t.kind === tile.kind && !leaving.has(t))
    shown.splice(last < 0 ? shown.length : last + 1, 0, tile)
    release(result.loosened, [tile])
    if (result.matched.length > 0) matched(result.matched, tile)
    else {
      sound.lift(tile.kind === GIFT ? 'crate' : tile.kind)
      if (pile.shelf.length >= pile.places - 2) sound.cue('alarm')
      if (pile.shelf.length === pile.places - 2 && level.level <= 4) tell('Careful, the shelf is filling up!')
    }
    after()
  }
  function after(): void {
    arrange()
    drawHelpers()
    stirred()
    if (pile.won) {
      won({ level: level.level, earned, helped, finished: finish() })
      return
    }
    keep()
    if (pile.full) void lose()
  }

  function matched(tiles: readonly Tile[], last: Tile): void {
    const mine = round
    const now = performance.now()
    chain = now < chainUntil ? chain + 1 : 1
    chainUntil = now + COMBO_MS
    const multiplier = Math.min(COMBO_MAX, chain)
    const times = multiplier * COIN_TIMES[mood]
    const gift = last.kind === GIFT ? pickOne(helpersAt(level.level), Math.random) : undefined
    if (gift) progress.helpers[gift]++
    const count = gift ? 0 : progress.finds[last.kind] = (progress.finds[last.kind] ?? 0) + 1
    const mends = count === AS_NEW
    if (mends) progress.coins += MEND_COINS
    const { wish } = progress
    const wished = wish !== null && wish.find === last.kind && !isGranted(wish) ? wish : null
    if (wished) wished.made++
    const finale = pile.won
    made++
    progress.coins += times
    earned += times
    for (const t of tiles) leaving.add(t)
    sound.deliver(last.kind === GIFT ? 'bell' : last.kind, chain - 1)
    if (level.level < 4) tell('')
    drawCombo(multiplier)
    buzz(chain > 2 ? 'combo' : 'set')
    setTimeout(() => { if (mine === round) void clear(tiles, times, { wished, finale, gift }) }, FLY_MS)
    if (mends) mending = wait(FLY_MS + 420).then(() => (mine === round ? mend(last.kind) : undefined))
    else if (Math.ceil(pile.setsLeft) === NEARLY && sets > 2 * NEARLY) pop(`Only ${NEARLY} sets left!`, middleOf(board), 'big')
  }
  /** A worn find is good as new. The streak waits until it has been seen. */
  async function mend(kind: string): Promise<void> {
    const mine = round
    const all = FINDS.filter((id) => (progress.finds[id] ?? 0) >= AS_NEW).length
    chainUntil = Infinity
    clearTimeout(chainTimer)
    combo.hidden = true
    await showMended(root, kind, `${all} of ${FINDS.length} finds mended`, stage)
    chainUntil = performance.now() + COMBO_MS
    if (mine !== round) return
    if (playing) drawCombo(Math.min(COMBO_MAX, chain))
    const { width, height } = purse.getBoundingClientRect()
    if (width * height > 0) void flyCoins({ x: innerWidth / 2, y: innerHeight * 0.6 }, purse, 5, stage, () => { if (!pile.won) drawPurse() })
  }
  async function clear(tiles: readonly Tile[], times: number, { wished, finale, gift }: { wished: Wish | null; finale: boolean; gift?: Helper }): Promise<void> {
    const mine = round
    const boxes = tiles.map((t) => nodes.get(t.id)!.getBoundingClientRect())
    const at = centreOf(boxes[1]!)
    for (const t of tiles) {
      leaving.delete(t)
      shown.splice(shown.indexOf(t), 1)
    }
    tiles.forEach((t, i) => {
      const node = nodes.get(t.id)!
      nodes.delete(t.id)
      node.inert = true
      if (calm()) { node.remove(); return }
      const pull = at.x - centreOf(boxes[i]!).x
      const small = boxes[i]!.width / node.offsetWidth
      void vanish(node, [
        { transform: 'none' }, { transform: finale ? 'translateY(-60%) scale(1.5)' : 'translateY(-22%) scale(1.12)', offset: finale ? 0.6 : 0.35, easing: 'ease-in' },
        { transform: `translate(${pull / small}px, -30%) scale(.9)`, offset: finale ? 0.85 : 0.75 }, { transform: `translate(${pull / small}px, -30%) scale(0)`, filter: 'brightness(3)' },
      ], { duration: finale ? 760 : 340, fill: 'forwards' }, node.firstElementChild!)
    })
    arrange()
    if (!calm()) await wait(finale ? 640 : 250)
    if (mine !== round) return
    scene.burst(at.x, at.y - 14, finale ? 90 : 18, finale ? 2 : 0.8)
    pop(`+${times}`, at)
    void flyCoins(at, purse, Math.min(3, times), stage, () => { if (!pile.won) drawPurse() })
    if (wished) void shine(at, middleOf(chip.element)).then(() => {
      if (mine !== round) return
      chip.draw(wished)
      chip.bump()
      if (!isGranted(wished)) return
      for (const [id, node] of nodes) mark(node, pile.tiles[id]!)
      sound.cue('reveal')
      if (playing) tell('All found! Win the level to hand them over.')
    })
    if (gift) openGift(at, gift)
    const spot = scene.spot(place, landed++, sets)
    await shine(at, scene.toScreen(spot.x, spot.y))
    if (mine !== round) return
    scene.bloom(spot, place.size * BLOOM)
  }
  /** A finished set travels as light to the island, or to the one who asked for it. */
  async function shine(from: Spot, to: Spot): Promise<void> {
    if (calm()) return
    const light = h('span', { class: 'light' })
    overlay.append(light)
    const high = Math.min(from.y, to.y) - 90
    await vanish(light, [
      { transform: `translate(${from.x}px, ${from.y}px) scale(.6)`, easing: 'cubic-bezier(.2,.7,.5,1)' },
      { transform: `translate(${(from.x + to.x) / 2}px, ${Math.max(30, high)}px) scale(1.5)`, offset: 0.5, easing: 'cubic-bezier(.5,0,.8,.4)' },
      { transform: `translate(${to.x}px, ${to.y}px) scale(.8)` },
    ], { duration: 560 })
  }
  function pop(text: string, at: Spot, look = ''): void {
    if (calm()) return
    const node = h('b', { class: `pop ${look}`, text })
    overlay.append(node)
    void vanish(node, [{ transform: `translate(${at.x}px, ${at.y}px) translate(-50%, -60%) scale(.4)`, opacity: 0 }, { transform: `translate(${at.x}px, ${at.y - 46}px) translate(-50%, -60%) scale(1.15)`, opacity: 1, offset: 0.25 }, { transform: `translate(${at.x}px, ${at.y - 60}px) translate(-50%, -60%)`, opacity: 1, offset: 0.7 }, { transform: `translate(${at.x}px, ${at.y - 90}px) translate(-50%, -60%)`, opacity: 0 }], { duration: 1000 })
  }
  function openGift(at: Spot, name: Helper): void {
    sound.cue('reveal')
    pop(`${HELPERS[name].name} +1`, { x: at.x, y: at.y - 60 }, 'big')
    announce(`A present: one ${HELPERS[name].name}.`)
  }
  function drawCombo(times: number): void {
    clearTimeout(chainTimer)
    combo.hidden = times < 2
    if (times < 2) return
    combo.replaceChildren(h('b', { text: `x${times}` }), h('span', { text: CHEERS[times]! }), h('i', { style: `animation-duration:${COMBO_MS}ms` }))
    if (!calm()) combo.animate([{ transform: 'scale(.6) rotate(-6deg)' }, { transform: 'scale(1.2) rotate(3deg)' }, { transform: 'none' }], { duration: 300 })
    chainTimer = setTimeout(() => { combo.hidden = true }, COMBO_MS)
  }

  function useHelper(name: Helper): void {
    if (!playing) return
    helped = true
    if (progress.helpers[name] > 0) progress.helpers[name]--
    else if (progress.coins >= HELPERS[name].price) { progress.coins -= HELPERS[name].price; drawPurse() } else return
    if (name === 'undo') {
      const back = pile.undo()
      if (back) shown.splice(shown.indexOf(back), 1)
      sound.cue('undo')
    } else if (name === 'magnet') {
      const { taken, loosened } = pile.magnet()
      shown = shown.filter((t) => !taken.includes(t))
      shown.unshift(...taken)
      release(loosened, taken)
      if (taken.length === SET) matched(taken, taken[0]!)
    } else {
      pile.shuffle(Math.random)
      sound.cue('undo')
      for (const t of pile.rest()) {
        const node = nodes.get(t.id)!
        mark(node, t)
        node.querySelector('img')!.src = heldUrl(faceOf(t.kind))!
        if (!calm()) node.firstElementChild!.animate([{ transform: 'rotateY(90deg) scale(.9)' }, { transform: 'none' }], { duration: 210 })
      }
    }
    after()
  }

  async function lose(): Promise<void> {
    const mine = round
    setPlaying(false)
    stopCoaching()
    await wait(420)
    if (mine !== round) return
    sound.cue('lost')
    if (!calm()) shelf.animate([{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-5px)' }, { transform: 'none' }], { duration: 380 })
    await wait(500)
    if (mine !== round) return
    drawHelpers()
    const left = Math.ceil(pile.setsLeft)
    const price = rescuePrice(level.level, rescues)
    const canRescue = progress.coins >= price
    showCard(ending, 'The shelf is full', calm(),
      h('h2', { text: left <= 5 ? 'So close!' : 'The shelf is full' }), h('p', { text: `${left <= 5 ? 'Only ' : ''}${plural(left, 'set')} left.` }),
      canRescue ? h('button', { type: 'button', class: 'plank primary', onclick: () => rescue(price) }, h('span', { text: 'Put three back and go on' }), price > 0 ? h('span', { class: 'goods' }, coin(), String(price)) : null) : null,
      // Only the full portal build has this choice. It costs nothing but a tap, and coins buy the same.
      import.meta.env.MODE === 'crazygames-full' && price > 0 && platform.rewardAvailable() ? watchButton() : null,
      wideButton('Try again', canRescue ? 'plain' : 'primary', lost))
  }
  function watchButton(): HTMLButtonElement {
    const button = wideButton('Watch an ad and go on', 'plain', () => {
      const mine = round
      const choices = ending.querySelectorAll('button')
      for (const b of choices) b.disabled = true
      void platform.requestReward({ started: () => sound.suspend('ad'), ended: () => sound.release('ad') }).then((outcome) => {
        if (mine !== round) return
        if (outcome === 'granted') { rescue(0); return }
        for (const b of choices) b.disabled = false
        button.remove()
      })
    })
    return button
  }
  function rescue(price: number): void {
    rescues++
    helped = true
    progress.coins -= price
    drawPurse()
    ending.replaceChildren()
    const back = pile.makeRoom(SET)
    shown = shown.filter((t) => !back.includes(t))
    setPlaying(true)
    sound.cue('undo')
    after()
  }
  async function finish(): Promise<void> {
    setPlaying(false)
    stopCoaching()
    const mine = round
    const coins = progress.coins
    await wait(calm() ? 0 : 1650)
    await mending
    if (mine !== round) return
    drawPurse(progress.coins - coins)
    root.classList.add('won')
    scene.open(openings())
    combo.hidden = true
    table.classList.add('gone')
  }

  /** The free tiles of the kind that is closest to a set now. */
  function nextTiles(): { tiles: Tile[]; ready: boolean } {
    const free = pile.free()
    const held = (t: Tile): number => pile.shelf.filter((o) => o.kind === t.kind).length
    const total = (t: Tile): number => held(t) + free.filter((o) => o.kind === t.kind).length
    const best = free.sort((a, b) => Math.min(SET, total(b)) - Math.min(SET, total(a)) || held(b) - held(a) || b.z - a.z)[0]
    return best ? { tiles: free.filter((t) => t.kind === best.kind), ready: total(best) >= SET } : { tiles: [], ready: false }
  }
  function stopCoaching(): void { clearTimeout(idle); guide.hide() }
  /** The hand leads in the first levels. After that a set wiggles when nothing has happened for a while, until the player is on their own. */
  function stirred(): void {
    const after = level.level <= COACHED ? 450 : hintAfter(level.level)
    stopCoaching()
    if (!playing || after === null) return
    idle = setTimeout(() => {
      const { tiles, ready } = nextTiles()
      if (!playing || !tiles[0]) return
      if (level.level <= COACHED) { guide.tap(nodes.get(tiles[0].id)!.getBoundingClientRect()); return }
      if (ready && !calm()) for (const t of tiles) nodes.get(t.id)?.firstElementChild?.animate([{ transform: 'none' }, { transform: 'rotate(-5deg) scale(1.06)' }, { transform: 'rotate(5deg) scale(1.06)' }, { transform: 'none' }], { duration: 420, iterations: 2 })
      stirred()
    }, after)
  }

  /** Where the island can be seen: beside or above the box, and after a win beside or above the card. */
  function openings(): Openings {
    const b = board.getBoundingClientRect(), y = title.getBoundingClientRect().bottom, won = root.classList.contains('won')
    const hidden = won || root.classList.contains('home') ? null : { x: b.left + RIM, y: b.top + RIM, width: b.width - 2 * RIM, height: b.height - 2 * RIM }
    if (innerWidth > innerHeight) return { open: { x: 0, y, width: b.left, height: (won ? innerHeight : shelf.getBoundingClientRect().top) - y }, hidden }
    const below = won ? ending.querySelector('.end-card')?.getBoundingClientRect().top ?? innerHeight * ABOVE_CARD : b.top
    return { open: { x: 0, y, width: innerWidth, height: Math.max(STRIP, below - y) }, hidden }
  }
  function resize(ms = 0): void {
    scene.resize(openings())
    if (root.classList.contains('won') || root.classList.contains('home')) scene.lookAtAll(ms)
    else scene.look(place, ms)
    table.classList.add('still')
    arrange(true)
    requestAnimationFrame(() => table.classList.remove('still'))
  }

  const tileAt = (event: Event): Tile | undefined => {
    const node = event.target instanceof Element ? event.target.closest<HTMLElement>('.tile') : null
    return node ? pile.tiles[Number(node.dataset['id'])] : undefined
  }
  table.addEventListener('pointerdown', (event) => {
    const tile = tileAt(event)
    if (tile && event.button === 0) tap(tile)
  })
  // Keyboard and assistive tools send a click without a pointer.
  table.addEventListener('click', (event) => {
    const tile = tileAt(event)
    if (tile && event.detail === 0) tap(tile)
  })
  const sizes = new ResizeObserver(() => resize())
  sizes.observe(root)
  sizes.observe(board)
  sizes.observe(shelf)

  return { fetchFaces, start, stop, resize, frame: () => scene.open(openings()), drawPurse }
}
