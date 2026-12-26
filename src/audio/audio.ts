import type { Settings } from '../save/progress.ts'
import { FOLEY_RATE, hasFoley, renderFoley, type FoleyName } from './foley.ts'
import { VOICES } from './voices.ts'

type SuspendReason = 'hidden' | 'ad' | 'gesture'
export type Cue = 'reject' | 'undo' | 'win' | 'reveal' | 'coin' | 'page' | 'chirp' | 'bench' | 'place' | 'alarm' | 'lost' | 'thaw' | 'unlock' | 'tide'

/** D major pentatonic over two octaves. A streak of sets climbs it. */
const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77]
/** Chord roots and tones of the slow background piece, as scale degrees in hertz. */
const CHORDS = [[146.83, 220, 293.66, 369.99], [123.47, 185, 293.66, 369.99], [98, 196, 293.66, 493.88], [110, 220, 329.63, 440]]
const BAR = 5.2

/** Original sounds, made on the spot. Silent when the browser has no Web Audio. */
export class Sound {
  private context: AudioContext | null = null
  private master!: GainNode
  private effects!: GainNode
  private ambience!: GainNode
  private music!: GainNode
  private noise!: AudioBuffer
  private readonly takes = new Map<FoleyName, AudioBuffer>()
  private readonly reasons = new Set<SuspendReason>(['gesture'])
  /** Changes with the switches of the player. `apply` makes it heard. */
  private readonly settings: Settings
  private siteMuted = false
  private bar = 0
  private nextBar = 0
  private timer: ReturnType<typeof setTimeout> | undefined

  /** Opening the sound device can take half a second, so it happens while the game loads. Nothing plays before the first tap. */
  private readonly device: AudioContext | null

  constructor(settings: Settings) {
    this.settings = settings
    this.device = Sound.openDevice()
  }
  private static openDevice(): AudioContext | null {
    try {
      const context = new AudioContext()
      if (context.state === 'running') void context.suspend().catch(() => undefined)
      return context
    } catch {
      return null
    }
  }

  get muted(): boolean { return this.settings.muted || this.siteMuted }

  /** Called from the first tap or key press. */
  unlock(): void {
    if (!this.reasons.has('gesture')) return
    this.reasons.delete('gesture')
    const context = this.device
    if (!context) return
    try {
      this.context = context
      const bus = (into: AudioNode): GainNode => { const node = context.createGain(); node.gain.value = 0; node.connect(into); return node }
      const limiter = context.createDynamicsCompressor()
      limiter.threshold.value = -14
      limiter.connect(context.destination)
      this.master = bus(limiter)
      this.effects = bus(this.master)
      this.ambience = bus(this.master)
      this.music = bus(this.master)
      const length = context.sampleRate * 2
      this.noise = context.createBuffer(1, length, context.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
      this.startShore()
      this.apply()
      this.resume()
    } catch {
      this.context = null
    }
  }

  apply(): void {
    if (!this.context) return
    const { effects, ambience, music } = this.settings
    const fade = (node: GainNode, value: number): void => { node.gain.setTargetAtTime(value, this.context!.currentTime, 0.12) }
    fade(this.master, this.muted ? 0 : 1)
    fade(this.effects, effects)
    fade(this.ambience, ambience * 0.5)
    fade(this.music, music * 0.5)
  }
  setSiteMuted(muted: boolean): void { this.siteMuted = muted; this.apply() }

  suspend(reason: SuspendReason): void {
    this.reasons.add(reason)
    clearTimeout(this.timer)
    void this.context?.suspend().catch(() => undefined)
  }
  release(reason: SuspendReason): void {
    this.reasons.delete(reason)
    this.resume()
  }
  private resume(): void {
    if (!this.context || this.reasons.size > 0) return
    void this.context.resume().catch(() => undefined)
    clearTimeout(this.timer)
    this.schedule()
  }

  private tone(bus: GainNode, frequency: number, level: number, decay: number, at = 0, type: OscillatorType = 'sine', attack = 0.004): void {
    const c = this.context!
    const start = c.currentTime + at
    const o = c.createOscillator()
    const a = c.createGain()
    o.type = type
    o.frequency.value = frequency
    a.gain.setValueAtTime(0, start)
    a.gain.linearRampToValueAtTime(level, start + attack)
    a.gain.exponentialRampToValueAtTime(0.0004, start + attack + decay * 4)
    o.connect(a).connect(bus)
    o.start(start)
    o.stop(start + attack + decay * 4 + 0.02)
  }
  private hiss(bus: GainNode, frequency: number, level: number, decay: number, kind: BiquadFilterType, at = 0, slide = 1): void {
    const c = this.context!
    const start = c.currentTime + at
    const s = c.createBufferSource()
    const f = c.createBiquadFilter()
    const a = c.createGain()
    s.buffer = this.noise
    f.type = kind
    f.frequency.setValueAtTime(frequency, start)
    f.frequency.exponentialRampToValueAtTime(frequency * slide, start + decay * 4)
    a.gain.setValueAtTime(level, start)
    a.gain.exponentialRampToValueAtTime(0.0004, start + decay * 4)
    s.connect(f).connect(a).connect(bus)
    s.start(start, Math.random())
    s.stop(start + decay * 4 + 0.02)
  }
  /** Thumb piano note, the voice of the island. */
  private pluck(bus: GainNode, frequency: number, level: number, at: number): void {
    this.tone(bus, frequency, level, 0.32, at)
    this.tone(bus, frequency * 3.01, level * 0.16, 0.07, at)
    this.tone(bus, frequency * 0.5, level * 0.2, 0.2, at)
  }

  private get audible(): boolean { return this.context !== null && !this.muted && this.reasons.size === 0 }

  /** Renders the sounds of a level ahead of time, also before the first tap, one per idle moment. */
  prepare(names: readonly string[]): void {
    if (!('AudioBuffer' in window)) return
    const waiting = names.filter((n) => hasFoley(n) && !this.takes.has(n)) as FoleyName[]
    const next = (): void => {
      const name = waiting.pop()
      if (!name) return
      this.take(name)
      setTimeout(next, 40)
    }
    next()
  }
  private take(name: FoleyName): AudioBuffer {
    let buffer = this.takes.get(name)
    if (!buffer) {
      const data = renderFoley(name)
      buffer = new AudioBuffer({ length: data.length, sampleRate: FOLEY_RATE })
      buffer.getChannelData(0).set(data)
      this.takes.set(name, buffer)
    }
    return buffer
  }
  /** Plays the own sound of a find or tool, never twice in exactly the same way. */
  private foley(name: string, level: number, at = 0): void {
    if (!hasFoley(name)) return
    const c = this.context!
    const source = c.createBufferSource()
    const volume = c.createGain()
    source.buffer = this.take(name)
    source.playbackRate.value = 0.96 + Math.random() * 0.08
    volume.gain.value = level
    source.connect(volume).connect(this.effects)
    source.start(c.currentTime + at)
  }

  /** Picking a find up: its own sound, quietly. */
  lift(object: string): void { if (this.audible) this.foley(object, 0.34) }
  /** A finished set: the find at full loudness, and the streak climbs one step. */
  deliver(object: string, streak: number): void {
    if (!this.audible) return
    this.foley(object, 1, 0.3)
    this.pluck(this.effects, SCALE[Math.min(SCALE.length - 1, streak)]!, 0.13, 0.42)
  }

  /** Something on the island answers a tap: an animal or the lighthouse with its voice, anything else with the sound of a find. */
  answer(name: string): void {
    if (!this.audible) return
    const voice = VOICES[name]
    if (!voice) { this.foley(name, 0.7); return }
    const c = this.context!
    // Without the sharpest overtones it sounds like something further away.
    const soft = c.createBiquadFilter()
    soft.frequency.value = voice.wave === 'sine' ? 6000 : 1900
    soft.connect(this.effects)
    const tune = 0.95 + Math.random() * 0.1
    for (const [at, from, to, seconds] of voice.slides) {
      const start = c.currentTime + at, o = c.createOscillator(), a = c.createGain()
      o.type = voice.wave
      o.frequency.setValueAtTime(from * tune, start)
      o.frequency.exponentialRampToValueAtTime(to * tune, start + seconds)
      a.gain.setValueAtTime(0, start)
      a.gain.linearRampToValueAtTime(voice.level, start + seconds * 0.2)
      a.gain.linearRampToValueAtTime(0, start + seconds)
      o.connect(a).connect(soft)
      o.start(start)
      o.stop(start + seconds)
    }
  }

  cue(name: Cue): void {
    if (!this.audible) return
    const e = this.effects
    switch (name) {
      case 'place': this.foley('bench', 0.7); this.pluck(e, SCALE[3]!, 0.14, 0.06); break
      case 'reject': this.tone(e, 233, 0.13, 0.07); this.tone(e, 196, 0.13, 0.09, 0.11); break
      case 'undo': this.hiss(e, 900, 0.12, 0.06, 'bandpass', 0, 2.2); break
      case 'alarm': [0, 0.17].forEach((at, i) => { this.tone(e, 74 - i * 9, 0.5, 0.06, at); this.tone(e, 148 - i * 18, 0.16, 0.03, at) }); break
      case 'lost': [5, 3, 1, 0].forEach((n, i) => this.pluck(e, SCALE[n]! / 2, 0.24, i * 0.16)); break
      case 'bench': this.foley('bench', 0.8, 0.34); break
      case 'win': [0, 2, 3, 5, 7].forEach((n, i) => this.pluck(e, SCALE[n]!, 0.24, 0.3 + i * 0.11)); break
      case 'reveal': [0, 3, 5, 7, 9].forEach((n, i) => this.pluck(e, SCALE[n]!, 0.2, i * 0.09)); this.hiss(e, 500, 0.1, 0.4, 'lowpass', 0, 3); break
      case 'coin': this.tone(e, 1318, 0.09, 0.12); this.tone(e, 1975, 0.08, 0.16, 0.07); break
      case 'thaw': [0, 0.06, 0.15, 0.27].forEach((at, i) => this.tone(e, 2093 + (i * 733) % 1500, 0.06, 0.09, at)); this.hiss(e, 5200, 0.09, 0.05, 'highpass'); break
      case 'unlock': this.foley('hinge', 0.3, 0.5); this.tone(e, 1480, 0.12, 0.02, 0.5); this.tone(e, 740, 0.14, 0.03, 0.58); break
      case 'tide': this.hiss(e, 380, 0.3, 0.42, 'lowpass', 0, 2.4); break
      case 'page': this.hiss(e, 2200, 0.12, 0.05, 'bandpass', 0, 1.6); break
      case 'chirp': [0, 0.13, 0.31].forEach((at, i) => this.tone(e, 2300 + i * 260, 0.045, 0.035, at, 'sine', 0.012)); break
    }
  }

  private startShore(): void {
    const c = this.context!
    // Two slow washes at different speeds never line up the same way twice.
    for (const [frequency, period, level] of [[420, 9.5, 0.2], [760, 13.7, 0.09]] as const) {
      const source = c.createBufferSource()
      source.buffer = this.noise
      source.loop = true
      const filter = c.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = frequency
      const swell = c.createGain()
      swell.gain.value = level * 0.55
      const wave = c.createOscillator()
      wave.frequency.value = 1 / period
      const depth = c.createGain()
      depth.gain.value = level * 0.45
      wave.connect(depth).connect(swell.gain)
      source.connect(filter).connect(swell).connect(this.ambience)
      source.start()
      wave.start()
    }
  }

  /** Writes one bar of music ahead of time, then sleeps until the next. */
  private schedule = (): void => {
    const c = this.context
    if (!c || this.reasons.size > 0) return
    if (this.nextBar < c.currentTime) this.nextBar = c.currentTime + 0.4
    const at = this.nextBar - c.currentTime
    const chord = CHORDS[Math.floor(this.bar / 2) % CHORDS.length]!
    // Four bars of rest in every twelve keep the piece from wearing thin.
    if (this.settings.music > 0 && !this.muted && this.bar % 12 < 8) {
      if (this.bar % 2 === 0) for (const f of chord.slice(0, 3)) this.tone(this.music, f, 0.05, 1.9, at, 'triangle', 1.6)
      const notes = 2 + Math.floor(Math.random() * 3)
      for (let i = 0; i < notes; i++) {
        const beat = Math.floor(Math.random() * 8) / 8
        const base = Math.random() < 0.6 ? chord[1 + Math.floor(Math.random() * 3)]! * 2 : SCALE[Math.floor(Math.random() * SCALE.length)]!
        this.pluck(this.music, base, 0.1 + Math.random() * 0.05, at + beat * BAR)
      }
    }
    this.bar++
    this.nextBar += BAR
    this.timer = setTimeout(this.schedule, Math.max(200, (at + BAR - 1) * 1000))
  }
}
