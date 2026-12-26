import { createPlatform } from '#platform'
import { findUrl, hold, persist, UI_URL } from './art/assets.ts'
import { Sound } from './audio/audio.ts'
import { PEOPLE } from './content/people.ts'
import { animalsAt, chapterOf, DYE_URL, looksOf, picturesOf, SUMMER_URL, TREATS } from './content/seasons.ts'
import { LIFE_URL } from './island/living.ts'
import { SAILS, Scene } from './island/scene.ts'
import { FINDS, PLACES, withWanted } from './puzzle/levels.ts'
import { browserStore } from './platform/platform.ts'
import { Maker } from './puzzle/maker.ts'
import { adjust } from './save/progress.ts'
import { spotOf } from './save/places.ts'
import { SAVE_KEY, Store } from './save/store.ts'
import { settleWish, toldBy } from './save/wishes.ts'
import { h } from './ui/dom.ts'
import { createHome } from './ui/home.ts'
import { icon } from './ui/icons.ts'
import { createPlay } from './ui/play.ts'
import { applySettings, openSettings } from './ui/settings.ts'
import { wideButton } from './ui/parts.ts'
import { ask, sheetEvents, sheetIsOpen } from './ui/sheet.ts'
import { createTouch } from './ui/touch.ts'
import { createWin } from './ui/win.ts'
import { portraitUrl } from './ui/wish.ts'
import './ui/tokens.css'
import './ui/base.css'
import './ui/game.css'
import './ui/rewards.css'
import './ui/island.css'

/** The mended finds beside the islanders, in pixels of the painting. */
const GIVEN_SIZE = 26

/** How long nothing may happen after a tap, in milliseconds, before a sign tells why. */
const PATIENCE = 400

/** Starts to fetch what every start needs, while other things get ready. If it fails, the place that needs it tries again. */
const fetchEarly = (...urls: readonly string[]): void => { for (const url of urls) hold(url).catch(() => undefined) }

async function boot(): Promise<void> {
  fetchEarly(LIFE_URL, SAILS.url)
  const root = document.getElementById('game')!
  const platform = createPlatform()
  await platform.init()
  const store = new Store(platform.store)
  const { progress } = store
  const { settings } = progress
  fetchEarly(...Object.values(looksOf(chapterOf(progress.level))).flatMap(picturesOf))
  // Keep the revision check and the write together across windows.
  let pending = false
  const save = async (): Promise<void> => {
    if (!navigator.locks) return store.save()
    pending = true
    await navigator.locks.request(SAVE_KEY, () => {
      if (pending) store.save()
      pending = false
    })
  }
  // Closing or reloading can discard a queued lock request.
  addEventListener('pagehide', () => {
    if (pending) store.save()
    pending = false
  })
  const startOver = (): void => {
    const reset = (): void => { store.reset(); location.reload() }
    if (navigator.locks) void navigator.locks.request(SAVE_KEY, reset)
    else reset()
  }
  applySettings(settings)
  // One who has played before there were wishes gets the first one now.
  if (!progress.wish) settleWish(progress)
  const quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const calm = (): boolean => settings.reduceMotion === 'on' || (settings.reduceMotion === 'auto' && quiet.matches)
  const sound = new Sound(settings)
  const maker = new Maker(browserStore, progress.level)

  const canvas = h('canvas', { class: 'scene', 'aria-hidden': 'true' })
  const life = h('canvas', { class: 'scene life', 'aria-hidden': 'true' })
  root.append(canvas, life)
  const scene = new Scene(canvas, life, calm)

  const purse = h('span', { class: 'purse' })
  const mute = h('button', { type: 'button', class: 'round mute', onclick: () => {
    settings.muted = !settings.muted
    sound.apply()
    save()
    drawMute()
  } })
  const settingsButton = h('button', { type: 'button', class: 'round to-settings', 'aria-label': 'Settings', onclick: () => openSettings({
    settings, sound, changed: () => { save(); drawMute() },
    startOver,
  }) }, icon('settings'))
  const homeButton = h('button', { type: 'button', class: 'round to-home', 'aria-label': 'To the island', onclick: goHome }, icon('home'))
  const tools = h('div', { class: 'level-tools' }, purse, mute, settingsButton, homeButton)
  const ending = h('div', { class: 'ending-place' })
  /** Tells the site when the player can really play. */
  let active = false
  const report = (): void => { if (active && !sheetIsOpen()) platform.gameplayStart(); else platform.gameplayStop() }
  sheetEvents.changed = report
  const play = createPlay({ root, scene, sound, platform, calm, progress, save, tools, purse, ending, won: (result) => void win(result), lost: again, active: (on) => { active = on; report() } })
  const home = createHome({
    progress, save, ending, purse, calm, play: () => void goOn(), changed: () => { play.drawPurse(); populate() }, cue: (name) => sound.cue(name),
    place: (treat) => touch.place(treat),
  })
  root.append(home.element, ending)
  const touch = createTouch({ root, scene, sound, progress, save, calm, busy: () => ending.childElementCount > 0 || sheetIsOpen(), changed: () => home.draw() })
  const win = createWin({
    progress, save, scene, sound, calm, ending, purse, populate, drawPurse: play.drawPurse,
    begin: () => { const mine = ++turn; return () => mine === turn }, frame: play.frame, goOn,
  })

  function drawMute(): void {
    mute.replaceChildren(icon(settings.muted ? 'muted' : 'sound'))
    mute.setAttribute('aria-label', settings.muted ? 'Turn sound on' : 'Turn sound off')
  }
  function populate(surprises: readonly string[] = []): void {
    scene.populate([
      ...PEOPLE.filter((p) => progress.told[p.id]).map((p) => ({ sprite: p.id, at: p.at, size: p.size, moves: 'sway' as const })),
      ...PEOPLE.flatMap((p) => toldBy(p, progress.told)).map((s) => ({ sprite: findUrl(s.find, '-after'), at: s.at, size: GIVEN_SIZE, moves: 'still' as const })),
      ...TREATS.filter((t) => progress.treats.includes(t.id)).map((t) => ({ sprite: t.id, at: spotOf(t, progress.spots), size: t.size, moves: 'still' as const })),
      ...animalsAt(progress.level).map((a) => ({ sprite: a.id, at: a.at, size: a.size, moves: a.behaviour })),
    ].filter((r) => !surprises.includes(r.sprite)))
  }
  /** Shows the island as it is before the level that comes next. */
  async function setIsland(level: number): Promise<void> {
    const chapter = chapterOf(level)
    // Nobody lives on the island before the first win, so a new player need not wait for the animals.
    await Promise.all([scene.load(looksOf(chapter)), level > 1 || progress.treats.length > 0 ? scene.loadSprites() : undefined])
    scene.restore(progress.done.map((i) => PLACES[i]!))
    populate()
  }
  function nextLevel(): ReturnType<Maker['get']> {
    const { level, losses, ease } = progress
    if (losses === 1) return maker.repeat(level) ?? maker.get(level, ease, 0)
    return maker.get(level, ease, Math.max(0, losses - 1))
  }

  const sign = (text: string): HTMLElement => h('p', { class: 'sign cream waiting', role: 'status', text })
  const waiting = sign('Waiting for pictures. Please check your connection.')
  /** The next level, which is ready as a rule. If not, a sign tells what the player waits for. */
  async function unpack(mine: number): ReturnType<Maker['get']> {
    const packing = sign('Packing the next box of finds')
    const late = setTimeout(() => { if (mine === turn) root.append(packing) }, PATIENCE)
    try { return await nextLevel() } finally { clearTimeout(late); packing.remove() }
  }
  /** Tries until it works, and tells the player when that takes long. Gives up when the player has gone elsewhere. */
  async function insist(work: () => Promise<unknown>, mine: number): Promise<void> {
    await persist(async () => { if (mine === turn) await work() }, () => { if (mine === turn) root.append(waiting) })
    if (mine === turn) waiting.remove()
  }
  /** Fetches the rest of the pictures one by one, those needed first at the front. It starts when the player can play, so it delays nothing. */
  let stocking = false
  async function stockUp(): Promise<void> {
    if (stocking) return
    stocking = true
    await persist(() => scene.loadSprites())
    const all = [...Object.values(UI_URL), ...PEOPLE.map((p) => portraitUrl(p.id)), ...FINDS.map((id) => findUrl(id)), SUMMER_URL, DYE_URL, ...FINDS.map((id) => findUrl(id, '-after'))]
    for (const url of all) await persist(() => hold(url))
  }

  let turn = 0
  async function goOn(): Promise<void> {
    const mine = ++turn
    touch.leave()
    for (const button of ending.querySelectorAll('button')) button.disabled = true
    const saved = progress.game
    const made = saved ? null : await unpack(mine)
    if (mine !== turn) return
    ending.replaceChildren()
    const level = saved ? { level: progress.level, tiles: saved.pile.tiles, gull: saved.pile.gull, tide: saved.pile.tide, rate: 1 }
      : progress.wish ? withWanted(made!, progress.wish.find) : made!
    await insist(() => Promise.all([setIsland(progress.level), play.fetchFaces(level)]), mine)
    if (mine !== turn) return
    root.classList.remove('home')
    void play.start(level, saved).then(stockUp)
    // The next level, and the pile for another try at this one, are made while this one is played.
    void maker.get(progress.level + 1, adjust(progress.ease, saved?.helped ? 'helped' : 'clean'), 0, true)
    if (progress.losses > 0) void maker.get(progress.level, adjust(progress.ease, 'lost'), progress.losses, true)
    else if (saved) void maker.get(progress.level, progress.ease, 0, true)
  }
  async function goHome(): Promise<void> {
    turn++
    play.stop()
    ending.replaceChildren()
    root.classList.add('home')
    root.classList.remove('won')
    play.frame()
    play.drawPurse()
    home.draw()
    const mine = turn
    await insist(() => setIsland(progress.level), mine)
    if (mine !== turn) return
    scene.lookAtAll()
    home.offerPresent()
    setTimeout(() => { if (mine === turn) touch.hint() }, 1700)
    void stockUp()
  }
  /** The first new try is the same pile. After that the piles get easier. */
  function again(): void {
    progress.losses++
    progress.ease = adjust(progress.ease, 'lost')
    progress.game = null
    save()
    void goOn()
  }

  addEventListener('pointerdown', () => sound.unlock(), { capture: true })
  addEventListener('keydown', () => sound.unlock(), { capture: true })
  addEventListener('contextmenu', (event) => event.preventDefault())
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sound.suspend('hidden')
    else { sound.release('hidden'); store.behind() }
  })
  platform.onMute((muted) => sound.setSiteMuted(muted))

  const note = (title: string, text: string, label = 'All right', run = (): void => undefined): void => { ask(title, text, [{ label, look: 'primary', run }]) }
  const NOT_SAVED = ['Progress can only be saved for this visit', 'The browser is not letting the game store anything. You can keep playing.'] as const
  store.onVolatile = () => note(...NOT_SAVED)
  store.onBehind = () => note('Continued in another window', 'The newest progress is there.', 'Go on from it here', () => location.reload())

  drawMute()
  play.resize()
  // A new player starts at once. Others come home to their island.
  if (progress.level === 1) await goOn()
  else {
    if (!progress.game) void nextLevel()
    await goHome()
  }
  document.getElementById('loading')?.remove()
  if (store.notice === 'volatile') note(...NOT_SAVED)
  else if (store.notice === 'restored') note('Your island was restored', 'The latest save was damaged, so an earlier one is in use.')
  else if (store.notice === 'future') note('Saved by a newer version', 'Your island is safe. This visit will not be saved over it.')
  const loop = (now: number): void => { scene.frame(now); requestAnimationFrame(loop) }
  requestAnimationFrame(loop)
}

boot().catch((error: unknown) => {
  console.error(error)
  document.getElementById('loading')?.replaceChildren(h('p', { text: 'The island could not be loaded.' }), wideButton('Try again', 'primary', () => location.reload()))
})
