import { artUrl, ATLAS_URL, frameOf, hasFrame, loadImage, loadUnpacked } from '../art/assets.ts'
import { shareOf, WORLD, type Point, type SpeciesDef } from '../content/island.ts'
import { LANDMARKS, middleOf, type LandmarkDef } from '../content/landmarks.ts'
import { fitTo, project, RATIO, wholeIsland, type Camera, type Size, type Spot, type Window } from './camera.ts'
import { Effects } from './effects.ts'
import { Pace } from './pace.ts'
import { createPainter, type Painter } from './painter.ts'
import type { Place } from '../puzzle/levels.ts'
import type { Look, Looks } from '../content/seasons.ts'

type Bloom = Spot & { radius: number; born: number }
type Spark = Spot & { vx: number; vy: number; born: number; life: number; size: number; colour: string }
/** An animal or a thing that stands on the island, in pixels of the painting. */
type Resident = {
  /** A frame of the shared sheet, or the address of a picture of its own. */
  sprite: string; at: Point; size: number; moves: SpeciesDef['behaviour'] | 'sway' }
type Flake = Spot & { speed: number; sway: number; phase: number; size: number }
/** What the island has of the screen: `open` is free of cards and boxes, `hidden` is the part that nothing of the island shows through. */
export type Openings = { open: Window; hidden: Window | null }

const MASK = 512
const GROW = 1100
/** How long a newcomer takes to jump onto the island. */
const LAND = 620
/** How long someone jumps after a tap, and how long the sails whirl. */
const HOP = 900
const WHIRL = 3600
/** Fingers hit small animals too. */
const REACH = 20
/** Dots for each pixel of the canvas with the animals. */
const FINEST = 2
/** Tells what moves in every painting. All looks share it, for they show the same island. */
const COLOURS = ['#ffe27a', '#fff6d8', '#9fe0b4', '#ffb35c']
const ease = (t: number): number => 1 - (1 - t) ** 3

const FLAKES = 42
/** What is in the air: `leaf` and petals turn as they fall, `snow` is round, and a `spark` floats and glows. When it is `dark`, everything on the island is darker too. */
type Air = { of: 'leaf' | 'snow' | 'spark'; colours: readonly string[]; dark?: true }
const CLEAR: Air = { of: 'leaf', colours: [] }
const AIR: Record<Look, Air> = {
  grey: CLEAR, summer: CLEAR, mist: CLEAR,
  autumn: { of: 'leaf', colours: ['#e2902c', '#c9542a', '#e8b63a'] },
  winter: { of: 'snow', colours: ['#ffffff'] },
  spring: { of: 'leaf', colours: ['#ffd3e2', '#fff0f5'] },
  night: { of: 'spark', colours: ['#ffe98a'], dark: true },
  aurora: { of: 'snow', colours: ['#ffffff'], dark: true },
  heather: { of: 'leaf', colours: ['#c79be0', '#e6c4f0'] },
  sunset: { of: 'spark', colours: ['#ffcf7a'] },
}
const isDark = (look: Look): boolean => AIR[look].dark === true
/** Things on the island are a little larger than life, so they can be seen on a phone. */
const LARGER = 1.25
/** A finished place is new a little beyond its edge. */
const WHOLE = 1.25
/** How far smoke and lamps reach from the middle of a building, in pixels of the painting. */
const NEAR = 170
/** The mended windmill is painted without sails. They turn on their own, around a point of the painting. */
export const SAILS = { url: artUrl('sails.webp'), x: 817.5, y: 95, size: 178, speed: 0.35 }

/** The island behind the game. A new look spreads over the old one wherever a set has landed. Above it live the animals, the weather and the sparks. */
export class Scene {
  private readonly painter: Painter
  /** In a level the tiles take most of the time. A phone that slows down there still shows the whole island at its best. */
  private readonly paces = { island: new Pace(), level: new Pace() }
  private get pace(): Pace { return this.hidden ? this.paces.level : this.paces.island }
  private painted = 0
  /** When the animals were drawn last. */
  private lived = 0
  /** The size of the screen. Asking the browser for it hundreds of times in a frame is slow. */
  private screen: Size = { width: innerWidth, height: innerHeight }
  private readonly life: HTMLCanvasElement
  private readonly lifePen: CanvasRenderingContext2D
  private readonly mask = document.createElement('canvas')
  /** Rises whenever the mask has to be drawn again. */
  private spread = 0
  private looks: Looks = { base: 'grey', fresh: 'summer' }
  private sprites: ImageBitmap | null = null
  private sails: ImageBitmap | null = null
  private readonly dark = new Map<HTMLImageElement | ImageBitmap, HTMLCanvasElement>()
  private residents: Resident[] = []
  private born = new Map<string, number>()
  private readonly pictures = new Map<string, HTMLImageElement>()
  private readonly effects = new Effects()
  /** Chimneys, windows and lamps, in shares of the painting. */
  private readonly homes = LANDMARKS.map(({ area, lights, smoke, moves }) => ({ ...shareOf(middleOf(area)), lights: lights.map(shareOf), smoke: smoke && shareOf(smoke), beam: moves === 'beam' }))
  /** Where everyone was drawn last, for taps. */
  private readonly drawn = new Map<string, Spot & { box: number }>()
  private readonly poked = new Map<string, number>()
  private turning = { angle: 0.6, at: 0, whirl: -WHIRL }
  private chosen: string | null = null
  private flakes: Flake[] = Array.from({ length: FLAKES }, () => ({ x: Math.random(), y: Math.random(), speed: 0.03 + Math.random() * 0.05, sway: 0.01 + Math.random() * 0.03, phase: Math.random() * 7, size: 2 + Math.random() * 3.5 }))
  private weather: Look = 'grey'
  private drift = 0
  private blooms: Bloom[] = []
  private spreading = true
  private sparks: Spark[] = []
  private camera: Camera = { x: 0.5, y: 0.5, zoom: 1 }
  private travel: { from: Camera; to: Camera; begin: number; ms: number } | null = null
  private view: Window = { x: 0, y: 0, width: 1, height: 1 }
  private hidden: Window | null = null
  private pendingFit = false
  private dirty = true
  private wasCalm = false
  private readonly calm: () => boolean

  constructor(canvas: HTMLCanvasElement, life: HTMLCanvasElement, calm: () => boolean) {
    this.painter = createPainter(canvas, () => { this.dirty = true })
    this.life = life
    this.lifePen = life.getContext('2d')!
    this.calm = calm
    this.mask.width = MASK
    this.mask.height = Math.round(MASK * RATIO)
  }
  async load(looks: Looks): Promise<void> {
    await Promise.all([this.sails ?? loadUnpacked(SAILS.url).then((sails) => { this.sails = sails }), this.painter.prepare(looks)])
    this.looks = looks
    // The dark copies are large, and only two seasons need them.
    if (!isDark(looks.base) && !isDark(looks.fresh)) this.dark.clear()
    this.pace.settle()
    this.dirty = true
  }
  async loadSprites(): Promise<void> {
    if (this.sprites) return
    const sprites = await loadUnpacked(ATLAS_URL)
    if (this.sprites) { sprites.close(); return }
    this.sprites = sprites
    if (this.calm()) this.dirty = true
  }

  resize(openings: Openings): void {
    this.screen = { width: innerWidth, height: innerHeight }
    this.open(openings)
    this.fit()
  }
  /** Which part of the screen the island has for itself from now on. */
  open({ open, hidden }: Openings): void {
    this.view = open
    const dots = this.pace.step.dots, turned = !hidden !== !this.hidden
    this.hidden = hidden
    if (turned) this.pace.settle(hidden ? this.paces.island : undefined)
    if (this.pace.step.dots !== dots) this.fit()
    this.dirty = true
  }
  /** Gives both canvases as many dots as the device can keep up with. */
  private fit(): void {
    const ratio = Math.min(this.painter.living ? this.pace.step.dots : FINEST, devicePixelRatio)
    fitTo(this.life, this.screen, ratio)
    this.painter.resize(ratio)
    this.pendingFit = false
    this.dirty = true
  }
  /** Whether something of this size around a point of the screen lies wholly behind the box. */
  private behind(x: number, y: number, reach: number): boolean {
    const h = this.hidden
    return h !== null && x - reach > h.x && x + reach < h.x + h.width && y - reach > h.y && y + reach < h.y + h.height
  }

  /** Places finished in earlier levels have the new look from the start. */
  restore(places: readonly Place[]): void {
    this.weather = places.length > 0 ? this.looks.fresh : this.looks.base
    this.blooms = places.map((p) => ({ x: p.x, y: p.y, radius: p.size * WHOLE, born: -GROW }))
    this.spreading = this.dirty = true
  }
  look(place: Pick<Place, 'x' | 'y' | 'size'>, ms = 1300): void {
    // The place fills the open part of the screen.
    const across = this.view.width / (place.size * 1.9), down = this.view.height / (place.size * 1.7)
    this.move(this.centred(place.x, place.y, Math.max(this.screen.width, Math.min(across, down)) / this.screen.width), ms)
  }
  lookAtAll(ms = 1600): void {
    this.move(wholeIsland(this.screen), ms)
  }
  private centred(x: number, y: number, zoom: number): Camera {
    const width = this.screen.width * zoom
    // The painting reaches both sides of the open part.
    const middle = this.view.x + this.view.width / 2
    const left = Math.min(this.view.x, Math.max(this.view.x + this.view.width - width, middle - x * width))
    return { x: (this.screen.width / 2 - left) / width, y: y + (this.screen.height / 2 - this.view.y - this.view.height / 2) / (width * RATIO), zoom }
  }
  private move(to: Camera, ms: number): void {
    this.dirty = true
    // A new screen size during a flight only changes where it ends.
    if (ms === 0 && this.travel) this.travel.to = to
    else if (ms === 0 || this.calm()) { this.camera = to; this.travel = null } else this.travel = { from: { ...this.camera }, to, begin: performance.now(), ms }
  }

  toScreen(x: number, y: number): Spot {
    return project(this.camera, this.screen, x, y)
  }
  /** Who and what is on the island now. What was not there before jumps in. */
  populate(residents: readonly Resident[]): void {
    if (this.calm()) this.dirty = true
    const before = new Set(this.residents.map((r) => r.sprite))
    const now = performance.now()
    if (before.size > 0) for (const { sprite } of residents) if (!before.has(sprite)) this.born.set(sprite, now)
    this.residents = [...residents].sort((a, b) => a.at[1] - b.at[1])
    // Unpacked beforehand and out of the way, or many at once would hold up a frame.
    for (const { sprite } of residents) if (!hasFrame(sprite) && !this.pictures.has(sprite)) void loadImage(sprite).then(async (image) => {
      await image.decode()
      this.pictures.set(sprite, image)
      if (this.calm()) this.dirty = true
    }).catch(() => undefined)
  }
  pan(dx: number, dy: number): void {
    if (this.travel) return
    const { width } = this
    this.camera = this.inside({ ...this.camera, x: this.camera.x - dx / width, y: this.camera.y - dy / (width * RATIO) })
    this.dirty = true
  }
  /** Keeps the edges of the painting out of the view. A painting that is smaller than the screen stays where it is. */
  private inside({ x, y, zoom }: Camera): Camera {
    const across = 0.5 / zoom, down = this.screen.height / 2 / (this.screen.width * zoom * RATIO)
    return { x: across < 0.5 ? Math.min(1 - across, Math.max(across, x)) : 0.5, y: down < 0.5 ? Math.min(1 - down, Math.max(down, y)) : this.camera.y, zoom }
  }
  /** Goes so close that a thing at this point of the painting can be moved with a finger, and the painting fills the screen. */
  lookClose(at: Point): void {
    const zoom = Math.max(this.camera.zoom, (0.85 * WORLD.width) / this.screen.width, (1.15 * this.screen.height) / RATIO / this.screen.width)
    this.move(this.inside({ ...shareOf(at), zoom }), 700)
  }
  /** The point of the painting under a point of the screen. */
  toWorld(x: number, y: number): Point {
    const zero = this.toScreen(0, 0), unit = this.unit
    return [Math.round((x - zero.x) / unit), Math.round((y - zero.y) / unit)]
  }
  /** The size of one pixel of the painting on the screen. */
  private get unit(): number { return this.width / WORLD.width }
  private get width(): number { return this.screen.width * this.camera.zoom }

  hit(x: number, y: number): string | null {
    let best: string | null = null, least = Infinity
    for (const { sprite } of this.residents) {
      const d = this.drawn.get(sprite)
      if (!d) continue
      const far = Math.hypot(d.x - x, d.y - d.box / 2 - y)
      if (far < Math.max(REACH, d.box * 0.55) && far < least) { best = sprite; least = far }
    }
    return best
  }
  /** Where someone is on the screen, from the top to the feet. */
  placeOf(sprite: string): { x: number; y: number; below: number } | null {
    const d = this.drawn.get(sprite)
    return d ? { x: d.x, y: d.y - d.box, below: d.y + 6 } : null
  }
  poke(sprite: string): void { this.poked.set(sprite, performance.now()) }
  choose(sprite: string | null): void { this.chosen = sprite; if (this.calm()) this.dirty = true }
  put(sprite: string, at: Point): void {
    if (this.calm()) this.dirty = true
    this.residents = this.residents.map((r) => (r.sprite === sprite ? { ...r, at } : r)).sort((a, b) => a.at[1] - b.at[1])
  }
  wake({ lights, smoke, moves }: LandmarkDef): void {
    this.effects.light(lights.map(shareOf))
    if (this.calm()) return
    if (smoke) this.effects.smoke(shareOf(smoke))
    if (moves === 'sails') this.turning.whirl = performance.now()
    if (moves === 'beam') this.effects.sweep(shareOf(lights[0]!))
  }
  /** Still as it was found, before anything was mended. */
  isGrey(at: Point): boolean { const { x, y } = shareOf(at); return this.lookAtSpot(x, y, performance.now()) === 'grey' }
  /** Part of a finished set is already there when a saved level goes on. */
  settle(at: Spot, radius: number): void { this.blooms.push({ ...at, radius, born: -GROW }); this.spreading = this.dirty = true }

  /** The spot where set number `index` of `count` lands: outwards from the middle in a sunflower spiral. */
  spot(place: Place, index: number, count: number): Spot {
    const far = place.size * 0.85 * Math.sqrt((index + 0.4) / count), turn = index * 2.4
    return { x: place.x + Math.cos(turn) * far, y: place.y + (Math.sin(turn) * far * 0.8) / RATIO }
  }
  finish(place: Place): void { this.bloom(place, place.size * WHOLE) }
  bloom(at: Spot, radius: number): void {
    this.blooms.push({ ...at, radius, born: this.calm() ? -GROW : performance.now() })
    const p = this.toScreen(at.x, at.y)
    this.burst(p.x, p.y, 26)
    this.spreading = this.dirty = true
  }
  burst(x: number, y: number, count: number, reach = 1): void {
    if (this.calm()) return
    const now = performance.now()
    for (let i = 0; i < count; i++) {
      const turn = Math.random() * Math.PI * 2, speed = (40 + Math.random() * 190) * reach
      this.sparks.push({ x, y, vx: Math.cos(turn) * speed, vy: Math.sin(turn) * speed - 60, born: now, life: 600 + Math.random() * 700, size: 2 + Math.random() * 4, colour: COLOURS[i % COLOURS.length]! })
    }
  }

  tileTapped(): void { this.paces.level.tap(performance.now()) }

  frame(now: number): void {
    const calm = this.calm()
    if (calm !== this.wasCalm) { this.wasCalm = calm; this.dirty = true }
    if (calm && !this.dirty && !this.travel && !this.spreading && !this.pendingFit && !this.effects.active && !this.sparks.length) return
    if (this.travel) {
      const t = Math.min(1, (now - this.travel.begin) / this.travel.ms)
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
      const { from, to } = this.travel
      this.camera = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, zoom: from.zoom + (to.zoom - from.zoom) * e }
      if (t >= 1) this.travel = null
      this.dirty = true
    }
    if (this.painter.living && this.pace.watch(now)) this.pendingFit = true
    if (!this.dirty && this.pace.waitForTile(now, this.lived)) return
    if (this.pendingFit && this.pace.canResize(now)) this.fit()
    const growing = this.blooms.some((b) => now - b.born < GROW)
    const moves = this.painter.living && !calm
    // A growing patch follows the painting's pace, including one last frame at full size.
    const elapsed = now - this.painted
    const nextPatch = this.spreading && (!growing || !moves || elapsed >= Math.min(60, this.pace.step.every))
    const paints = this.dirty || nextPatch || (moves && elapsed >= this.pace.step.every)
    if (paints) {
      if (this.spreading || growing) { this.drawMask(now); this.spreading = growing }
      this.dirty = false
      this.paint(now, moves)
    }
    if (paints || now - this.lived >= this.pace.step.animals) this.drawLife(now)
  }
  private paint(now: number, moves: boolean): void {
    if (!this.sails) return
    const { width } = this, { x, y } = this.toScreen(0, 0)
    this.painter.paint({ left: x, top: y, width, height: width * RATIO, looks: this.looks, mask: this.mask, spread: this.spread, time: moves ? now / 1000 : 0, hidden: this.hidden })
    this.painted = now
  }

  private drawMask(now: number): void {
    const mask = this.mask.getContext('2d')!
    mask.clearRect(0, 0, MASK, this.mask.height)
    for (const b of this.blooms) {
      const r = b.radius * MASK * ease(Math.min(1, Math.max(0, (now - b.born) / GROW)))
      if (r <= 0) continue
      const g = mask.createRadialGradient(b.x * MASK, b.y * this.mask.height, r * 0.45, b.x * MASK, b.y * this.mask.height, r)
      g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)')
      mask.fillStyle = g
      mask.fillRect(b.x * MASK - r, b.y * this.mask.height - r, r * 2, r * 2)
    }
    this.spread++
  }
  private drawRings(pen: CanvasRenderingContext2D, now: number): void {
    pen.globalCompositeOperation = 'lighter'
    for (const b of this.blooms) {
      const t = (now - b.born) / GROW
      if (t >= 1 || t < 0) continue
      const p = this.toScreen(b.x, b.y)
      pen.strokeStyle = `rgba(255, 226, 130, ${0.7 * (1 - t)})`
      pen.lineWidth = 10 * (1 - t) + 1
      pen.beginPath()
      pen.arc(p.x, p.y, b.radius * this.width * ease(t), 0, Math.PI * 2)
      pen.stroke()
    }
    pen.globalCompositeOperation = 'source-over'
  }

  /** At night the things on the island are darker too. */
  private lookAtSpot(x: number, y: number, now: number): Look {
    const fresh = this.blooms.some((b) => now - b.born >= GROW && Math.hypot(b.x - x, (b.y - y) * RATIO) < b.radius * 0.8)
    return fresh ? this.looks.fresh : this.looks.base
  }
  private darkened(image: HTMLImageElement | ImageBitmap): HTMLCanvasElement {
    let dark = this.dark.get(image)
    if (!dark) {
      dark = document.createElement('canvas')
      dark.width = image.width
      dark.height = image.height
      const pen = dark.getContext('2d')!
      pen.drawImage(image, 0, 0)
      pen.globalCompositeOperation = 'source-atop'
      pen.fillStyle = 'rgba(24, 32, 96, 0.52)'
      pen.fillRect(0, 0, dark.width, dark.height)
      this.dark.set(image, dark)
    }
    return dark
  }
  private drawLife(now: number): void {
    this.lived = now
    const pen = this.lifePen
    const ratio = this.life.width / this.screen.width
    pen.setTransform(ratio, 0, 0, ratio, 0, 0)
    pen.clearRect(0, 0, this.screen.width, this.screen.height)
    this.drawRings(pen, now)
    this.drawSails(pen, now)
    for (const [i, r] of this.residents.entries()) this.drawResident(pen, r, i, now)
    const at = (x: number, y: number): Spot => this.toScreen(x, y)
    if (!this.calm()) for (const [i, home] of this.homes.entries()) {
      const p = at(home.x, home.y)
      if (this.behind(p.x, p.y, NEAR * this.unit)) continue
      const look = this.lookAtSpot(home.x, home.y, now)
      if (look !== 'grey') this.effects.live(pen, home, isDark(look), at, this.unit, now / 1000 + i * 2.3)
    }
    this.effects.draw(pen, at, this.unit, now)
    this.drawWeather(pen, now)
    pen.globalCompositeOperation = 'lighter'
    this.sparks = this.sparks.filter((s) => now - s.born < s.life)
    for (const s of this.sparks) {
      const t = (now - s.born) / 1000, left = 1 - (now - s.born) / s.life
      pen.globalAlpha = left
      pen.fillStyle = s.colour
      pen.beginPath()
      pen.arc(s.x + s.vx * t, s.y + s.vy * t + 130 * t * t, s.size * left, 0, Math.PI * 2)
      pen.fill()
    }
    pen.globalAlpha = 1
    pen.globalCompositeOperation = 'source-over'
  }
  private drawSails(pen: CanvasRenderingContext2D, now: number): void {
    const { x, y } = shareOf([SAILS.x, SAILS.y])
    const look = this.lookAtSpot(x, y, now)
    if (!this.sails || look === 'grey') return
    const p = this.toScreen(x, y), size = SAILS.size * this.unit
    if (this.behind(p.x, p.y, size / 2)) return
    // After a tap they whirl and slow down again.
    const sails = this.turning, fast = Math.max(0, 1 - (now - sails.whirl) / WHIRL)
    if (!this.calm()) sails.angle += Math.min(0.1, (now - sails.at) / 1000) * SAILS.speed * (1 + 24 * fast * fast)
    sails.at = now
    pen.save()
    pen.translate(p.x, p.y)
    pen.rotate(sails.angle)
    pen.drawImage(isDark(look) ? this.darkened(this.sails) : this.sails, -size / 2, -size / 2, size, size)
    pen.restore()
  }
  private drawResident(pen: CanvasRenderingContext2D, r: Resident, index: number, now: number): void {
    const own = this.pictures.get(r.sprite), sheet = own ?? (hasFrame(r.sprite) ? this.sprites : null)
    if (!sheet) return
    const [sx, sy, sw, sh] = own ? [0, 0, own.naturalWidth, own.naturalHeight] : frameOf(r.sprite)
    const share = shareOf(r.at)
    const p = this.toScreen(share.x, share.y)
    const box = r.size * LARGER * this.unit
    if (p.x < -box || p.x > this.screen.width + box || p.y < -box || p.y > this.screen.height + box || this.behind(p.x, p.y, box * 2.5)) { this.drawn.delete(r.sprite); return }
    // A newcomer falls from above and springs a little.
    const landing = this.calm() ? 1 : Math.min(1, (now - (this.born.get(r.sprite) ?? -LAND)) / LAND)
    const scale = (box / Math.max(sw, sh)) * (landing < 1 ? ease(landing) * (1 + 0.35 * Math.sin(landing * Math.PI)) : 1)
    const t = this.calm() ? 0 : now / 1000 + index * 1.7
    let dx = 0, dy = 0, turn = 0, face = 1
    if (r.moves === 'hop') dy = -Math.max(0, Math.sin(t * 5)) * box * (t % 6 < 1.3 ? 0.28 : 0)
    else if (r.moves === 'walk') { dx = Math.sin(t * 0.35) * box * 0.9; face = Math.cos(t * 0.35) > 0 ? 1 : -1; dy = -Math.abs(Math.sin(t * 6)) * box * 0.04 }
    else if (r.moves === 'swim') { dx = Math.sin(t * 0.25) * box * 1.2; face = Math.cos(t * 0.25) > 0 ? 1 : -1; dy = Math.sin(t * 1.6) * box * 0.05 }
    else if (r.moves === 'flutter') { dx = Math.sin(t * 0.8) * box * 1.6; dy = Math.sin(t * 2.3) * box * 0.6 - box * 0.4; turn = Math.sin(t * 3) * 0.25 }
    else if (r.moves === 'peek') turn = Math.sin(t * 14) * (t % 5 < 0.8 ? 0.12 : 0)
    else if (r.moves === 'sway') turn = Math.sin(t * 1.3) * 0.035
    else if (r.moves === 'surface') dy = Math.sin(t * 0.9) * box * 0.08
    const hop = this.calm() ? 1 : Math.min(1, (now - (this.poked.get(r.sprite) ?? -HOP)) / HOP)
    if (hop < 1) { dy -= Math.abs(Math.sin(hop * Math.PI * 2)) * box * 0.42 * (1 - hop); turn += Math.sin(hop * 22) * 0.16 * (1 - hop) }
    this.drawn.set(r.sprite, { x: p.x + dx, y: p.y + dy, box })
    if (r.sprite === this.chosen) {
      if (!this.calm()) dy -= (1 + Math.sin(now / 190)) * box * 0.05
      pen.fillStyle = 'rgba(255, 226, 122, 0.55)'
      pen.strokeStyle = '#fff6d8'
      pen.lineWidth = 2.5
      pen.beginPath()
      pen.ellipse(p.x, p.y - box * 0.06, box * 0.62, box * 0.26, 0, 0, Math.PI * 2)
      pen.fill()
      pen.stroke()
    }
    const image = isDark(this.lookAtSpot(share.x, share.y, now)) ? this.darkened(sheet) : sheet
    pen.save()
    pen.translate(p.x + dx, p.y + dy - (1 - ease(landing)) * box * 1.4)
    pen.rotate(turn)
    pen.scale(face * scale, scale)
    pen.drawImage(image, sx, sy, sw, sh, -sw / 2, -sh, sw, sh)
    pen.restore()
  }
  private drawWeather(pen: CanvasRenderingContext2D, now: number): void {
    const { of, colours } = AIR[this.weather], glow = of === 'spark'
    if (colours.length === 0 || this.calm()) return
    const step = Math.min(0.05, now / 1000 - this.drift)
    this.drift = now / 1000
    for (const [i, f] of this.flakes.entries()) {
      const t = now / 1000 + f.phase
      if (glow) f.y = (f.y + Math.sin(t * 0.7) * 0.0004 + 1) % 1
      else f.y = (f.y + f.speed * step) % 1
      const x = ((f.x + Math.sin(t * 0.8) * f.sway + (glow ? 0 : t * 0.006)) % 1) * this.screen.width, y = f.y * this.screen.height
      if (this.behind(x, y, f.size)) continue
      pen.globalAlpha = glow ? Math.max(0, Math.sin(t * 1.6)) * 0.9 : 0.85
      pen.fillStyle = colours[i % colours.length]!
      pen.beginPath()
      if (of !== 'leaf') pen.arc(x, y, glow ? f.size * 0.6 : f.size * 0.7, 0, Math.PI * 2)
      else pen.ellipse(x, y, f.size * 1.5, f.size * (0.35 + Math.abs(Math.sin(t * 1.7)) * 0.6), t, 0, Math.PI * 2)
      pen.fill()
    }
    pen.globalAlpha = 1
  }
}
