import { artUrl } from '../art/assets.ts'
import { DECORATIONS, WILDLIFE, type DecorationDef, type SpeciesDef } from './island.ts'
import { CHAPTER } from '../puzzle/levels.ts'

/** The looks of the island. The first ten levels bring it back to life, then a new season spreads over it every ten levels. */
export type Look = 'grey' | 'summer' | 'autumn' | 'winter' | 'spring' | 'night' | 'aurora' | 'heather' | 'sunset' | 'mist'
/** The look that spreads during a chapter, and the one it covers. */
export type Looks = { base: Look; fresh: Look }
export const GREY_URL = artUrl('before-hd.webp')
export const SUMMER_URL = artUrl('now-hd.webp')
export const DYE_URL = artUrl('dye.webp')
/** The pictures that a look is made of. Every season is the summer painting in other colours, see `dye.ts`. */
export const picturesOf = (look: Look): readonly string[] => look === 'grey' ? [GREY_URL] : look === 'summer' ? [SUMMER_URL] : [SUMMER_URL, DYE_URL]
export const LOOK_TEXT: Record<Look, { name: string; place: string; all: string }> = {
  grey: { name: 'Grey days', place: '', all: '' },
  summer: { name: 'Summer', place: 'alive again', all: 'Summer is here!' },
  autumn: { name: 'Autumn', place: 'in autumn colours', all: 'Autumn is here!' },
  winter: { name: 'Winter', place: 'white with snow', all: 'Winter is here!' },
  spring: { name: 'Spring', place: 'in blossom', all: 'Spring is here!' },
  night: { name: 'Midsummer night', place: 'lit for the night', all: 'Midsummer night is here!' },
  aurora: { name: 'Northern lights', place: 'under the northern lights', all: 'The northern lights are here!' },
  heather: { name: 'Heather time', place: 'purple with heather', all: 'The heather is in bloom!' },
  sunset: { name: 'Golden evening', place: 'golden in the evening sun', all: 'A golden evening is here!' },
  mist: { name: 'Misty morning', place: 'soft with mist', all: 'A misty morning is here!' },
}
const YEAR: readonly Look[] = ['autumn', 'winter', 'aurora', 'spring', 'night', 'summer', 'heather', 'sunset', 'mist']

export const chapterOf = (level: number): number => Math.floor((level - 1) / CHAPTER)
export const looksOf = (chapter: number): Looks => ({
  base: chapter === 0 ? 'grey' : chapter === 1 ? 'summer' : YEAR[(chapter - 2) % YEAR.length]!,
  fresh: chapter === 0 ? 'summer' : YEAR[(chapter - 1) % YEAR.length]!,
})

/** A present waits after every fifth level. The first ones bring an animal. */
export const PRESENT_EVERY = 5
export const animalsAt = (level: number): readonly SpeciesDef[] => WILDLIFE.slice(0, Math.floor((level - 1) / PRESENT_EVERY))

export type Treat = DecorationDef & { price: number }
const CHEAPEST = 120
const PRICE_STEP = 30
/** Things to buy for the island, from cheap to dear, one part of the island after another. */
export const TREATS: readonly Treat[] = DECORATIONS[0]!.flatMap((_, turn) => DECORATIONS.map((part) => part[turn]!)).map((thing, i) => ({ ...thing, price: CHEAPEST + i * PRICE_STEP }))
