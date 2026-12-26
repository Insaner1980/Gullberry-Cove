import { countKinds, SET, SHELF, type Snapshot } from '../puzzle/rules.ts'
import { OBJECTS } from '../content/objects.ts'
import { PEOPLE } from '../content/people.ts'
import { TREATS } from '../content/seasons.ts'
import { onLand, type Point } from '../content/island.ts'
import { CHAPTER, PLACES, validTiles } from '../puzzle/levels.ts'
import { placesLeft } from './places.ts'
import type { Wish } from './wishes.ts'

export const HELPER_NAMES = ['undo', 'magnet', 'shuffle'] as const
export type Helper = (typeof HELPER_NAMES)[number]
export type Settings = {
  muted: boolean
  effects: number
  ambience: number
  music: number
  /** `auto` follows the operating system. */
  reduceMotion: 'auto' | 'on' | 'off'
  highContrast: boolean
  largeText: boolean
  /** Only on devices that can shake. */
  vibration: boolean
}
/** A level in the middle. It is saved after every move. */
export type Game = { level: number; pile: Snapshot; sets: number; landed: number; earned: number; rescues: number; helped: boolean }
export type Progress = {
  version: number
  /** Counts the saves, so that two open windows cannot undo each other. */
  revision: number
  /** The level to play next, counted from 1. */
  level: number
  /** The place that this level changes, and those that have the new look already, as positions in `PLACES`. */
  place: number
  done: number[]
  coins: number
  helpers: Record<Helper, number>
  /** Fits the difficulty to the player: below zero for one who wins easily. */
  ease: number
  /** Losses in the current level. */
  losses: number
  /** Sets made of each find. */
  finds: Record<string, number>
  treats: string[]
  /** Where the player has put them. The others stand where they came. */
  spots: Record<string, Point>
  /** What an islander asks for now. */
  wish: Wish | null
  /** Stories told by each islander, and all wishes granted. */
  told: Record<string, number>
  granted: number
  /** Explanations that have been shown. */
  seen: string[]
  /** The last day with a present, and how many there have been. */
  day: string
  days: number
  settings: Settings
  game: Game | null
}

/** Sets of one find that make it good as new, and the coins for it. */
export const AS_NEW = 10
export const MEND_COINS = 50

export const VERSION = 6
const freshSettings = (): Settings => ({ muted: false, effects: 0.8, ambience: 0.5, music: 0.45, reduceMotion: 'auto', highContrast: false, largeText: false, vibration: true })
export const freshProgress = (): Progress => ({ version: VERSION, revision: 0, level: 1, place: 0, done: [], coins: 0, helpers: { undo: 3, magnet: 1, shuffle: 1 }, ease: 0, losses: 0, finds: {}, treats: [], spots: {}, wish: null, told: {}, granted: 0, seen: [], day: '', days: 0, settings: freshSettings(), game: null })

const whole = (value: unknown, least: number, otherwise: number): number => (Number.isInteger(value) && (value as number) >= least ? value as number : otherwise)
const texts = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [])
type Loose<T> = { [K in keyof T]?: unknown }
const record = <T>(value: unknown): Loose<T> => (typeof value === 'object' && value !== null ? value : {})

/** Reads any earlier save. What makes no sense falls back to a fresh start of that part only. */
export function clean(data: unknown): Progress {
  const old = record<Progress & { wins: number; muted: boolean }>(data)
  const fresh = freshProgress()
  const helpers = record<Record<Helper, number>>(old.helpers)
  // The first trial had no version and ten levels, counted from 0. It started over after the last one.
  const level = old.version === undefined && old.wins !== undefined ? Math.max(whole(old.level, 0, 0), whole(old.wins, 0, 0)) + 1 : whole(old.level, 1, 1)
  const counts = (value: unknown): Record<string, number> => Object.fromEntries(Object.entries(record<Record<string, number>>(value)).filter(([, n]) => whole(n, 1, 0) > 0)) as Record<string, number>
  const told = Object.fromEntries(Object.entries(counts(old.told)).flatMap(([id, n]) => { const who = PEOPLE.find((p) => p.id === id); return who ? [[id, Math.min(n, who.stories.length)]] : [] }))
  const treats = texts(old.treats).filter((id) => TREATS.some((t) => t.id === id))
  return {
    version: VERSION, revision: whole(old.revision, 0, 0), level, ...cleanPlaces(old.place, old.done, level),
    coins: whole(old.coins, 0, 0),
    helpers: { undo: whole(helpers.undo, 0, fresh.helpers.undo), magnet: whole(helpers.magnet, 0, fresh.helpers.magnet), shuffle: whole(helpers.shuffle, 0, fresh.helpers.shuffle) },
    ease: typeof old.ease === 'number' && Math.abs(old.ease) <= 1 ? old.ease : 0,
    losses: whole(old.losses, 0, 0),
    finds: counts(old.finds),
    treats, spots: Object.fromEntries(Object.entries(record<Progress['spots']>(old.spots)).filter((entry): entry is [string, Point] => treats.includes(entry[0]) && Array.isArray(entry[1]) && entry[1].length === 2 && entry[1].every(Number.isInteger) && onLand(entry[1] as unknown as Point))),
    wish: cleanWish(old.wish, told), told, granted: whole(old.granted, 0, 0),
    seen: texts(old.seen),
    day: typeof old.day === 'string' ? old.day : '', days: whole(old.days, 0, 0),
    // Version 2 knew only the mute switch.
    settings: cleanSettings({ muted: old.muted, ...record<Settings>(old.settings) }),
    game: cleanGame(old.game, level),
  }
}
/** Up to version 5 the places changed in their own order. */
export function cleanPlaces(place: unknown, data: unknown, level: number): Pick<Progress, 'place' | 'done'> {
  const count = (level - 1) % CHAPTER
  const known = Array.isArray(data) ? [...new Set(data as unknown[])].filter((i): i is number => Number.isInteger(i) && (i as number) >= 0 && (i as number) < CHAPTER) : []
  const done = known.length === count ? known : PLACES.map((_, i) => i).slice(0, count)
  const left = placesLeft(done)
  return { done, place: left.find((i) => i === place) ?? left[0]! }
}
function cleanWish(data: unknown, told: Record<string, number>): Wish | null {
  const { who, find, sets, made, story } = record<Wish>(data)
  const person = PEOPLE.find((p) => p.id === who)
  if (!person || typeof find !== 'string' || !Object.hasOwn(OBJECTS, find) || whole(sets, 1, 0) === 0) return null
  if (story === true && person.stories[told[person.id] ?? 0]?.find !== find) return null
  return { who: person.id, find, sets: sets as number, made: whole(made, 0, 0), story: story === true }
}
function cleanSettings(old: Loose<Settings>): Settings {
  const loudness = (value: unknown, otherwise: number): number => (typeof value === 'number' && value >= 0 && value <= 1 ? value : otherwise)
  const fresh = freshSettings()
  return {
    muted: old.muted === true, highContrast: old.highContrast === true, largeText: old.largeText === true, vibration: old.vibration !== false,
    effects: loudness(old.effects, fresh.effects), ambience: loudness(old.ambience, fresh.ambience), music: loudness(old.music, fresh.music),
    reduceMotion: old.reduceMotion === 'on' || old.reduceMotion === 'off' ? old.reduceMotion : 'auto',
  }
}
function cleanGame(data: unknown, level: number): Game | null {
  const game = data as Game | null | undefined
  try {
    if (!game || game.level !== level) return null
    const { tiles, lying, shelf, taken } = game.pile
    if (!validTiles(tiles) || !Array.isArray(lying) || !lying.length || !Array.isArray(shelf) || !Array.isArray(taken)) return null
    const known = (id: number): boolean => tiles[id]?.id === id
    const once = new Set([...lying, ...shelf])
    const right = shelf.length <= SHELF && once.size === lying.length + shelf.length && [...once].every(known)
      && taken.length === shelf.length && new Set(taken).size === shelf.length && taken.every((id) => shelf.includes(id))
      && [...countKinds([...once].map((id) => tiles[id]!)).values()].every((count) => count % SET === 0)
    // Version 3 knew no tide.
    const pile = { ...game.pile, gull: whole(game.pile.gull, 0, 0), tide: whole(game.pile.tide, 0, 0) }
    return right ? { ...game, pile, sets: whole(game.sets, 1, 1), landed: whole(game.landed, 0, 0), earned: whole(game.earned, 0, 0), rescues: whole(game.rescues, 0, 0) } : null
  } catch { return null }
}

const EASIER = 0.08
const HARDER = 0.04
const MOST_EASE = 0.45
const LEAST_EASE = -0.25
/** After a win the next levels get a touch harder, after a loss a bit easier. */
export function adjust(ease: number, result: 'clean' | 'helped' | 'lost'): number {
  const change = { clean: -HARDER, helped: -HARDER / 2, lost: EASIER }[result]
  return Math.min(MOST_EASE, Math.max(LEAST_EASE, ease + change))
}

/** What it costs to put three back from a full shelf. The first time in a level is free at the start of the game and slowly gets a price. */
export const rescuePrice = (level: number, rescues: number): number => Math.min(100, Math.max(0, level - 10) * 5) + rescues * 100

export function today(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}
export const WEEK = 7
