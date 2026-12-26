import { beside, Pile, SET, type Deal, type Random, type Tile, type Wrap } from './rules.ts'

/** How often the player overlooks the best plan. */
const SLIP = 0.1
/** How far off the player's guess of the cost of a plan may be, in tenths of a tile. */
const BLUR = 14
/** What it costs, in tenths of a tile, that something holds a tile of the plan. The way to a key is counted tile by tile. */
const HELD: Partial<Record<Wrap, number>> = { rope: 12, ice: 16 }
const WET = 8
/** What it is worth that a set melts a tile, or that the key is on the way. */
const MELTS = 5
const OPENS = 8

/** Plays like a person who thinks ahead: sees what sticks out of the pile, plans a whole set and counts how much shelf it needs. Tells whether it wins. */
export function carefulPlay(deal: Deal, random: Random, study = studyDeal(deal)): boolean {
  const pile = new Pile(deal)
  while (!pile.won && !pile.full) pile.pick(choose(pile, random, study))
  return pile.won
}

/** At least a quarter of the tile can be seen. Bits 1 and 2 are its upper quarters, 4 and 8 the lower ones. */
function cover(tile: Tile, { x, y }: Tile): number {
  const across = x < tile.x ? 1 : x > tile.x ? 2 : 3
  return (y <= tile.y ? across : 0) | (y >= tile.y ? across << 2 : 0)
}
function countBits(word: number): number {
  let n = word - ((word >>> 1) & 0x55555555)
  n = (n & 0x33333333) + ((n >>> 2) & 0x33333333)
  return Math.imul((n + (n >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24
}
/** Tiles as bits, one for each id. Paths are joined and compared thousands of times for every level, and with sets of objects that is slow on a phone.
 * Browsers keep numbers of 30 bits in a plain list as they are, and such a short list is made faster than a typed one. */
type Bits = number[]
const WORD = 30
const noBits = (pile: Deal | Pile): Bits => { const bits: Bits = []; for (let i = 0; i < pile.tiles.length; i += WORD) bits.push(0); return bits }
const has = (bits: Bits, id: number): boolean => (bits[(id / WORD) | 0]! & (1 << id % WORD)) !== 0
const add = (bits: Bits, id: number): void => { bits[(id / WORD) | 0]! |= 1 << id % WORD }
const join = (bits: Bits, more: Bits): void => { for (let w = 0; w < bits.length; w++) bits[w]! |= more[w]! }

/** All that lies there of one kind, and those of them that the player can see. */
type Kind = { all: Bits; seen: Tile[]; index: number }

/** Every trial has the same kinds and overlaps. Only the tiles still present count on a move. */
export function studyDeal(deal: Deal | Pile) {
  const pile = deal instanceof Pile ? deal : new Pile(deal)
  const kinds = new Map<string, Kind>()
  const byId = pile.tiles.map((t) => {
    let kind = kinds.get(t.kind)
    if (!kind) kinds.set(t.kind, kind = { all: noBits(pile), seen: [], index: kinds.size })
    add(kind.all, t.id)
    return kind
  })
  const above = pile.tiles.map((t) => pile.blockers(t).map((b) => ({ id: b.id, mask: cover(t, b) })))
  return { byId, above, kinds: [...kinds.values()] }
}

export function choose(pile: Pile, random: Random, study = studyDeal(pile)): Tile {
  const { byId, above, kinds } = study
  const free = pile.free()
  const held = new Array<number>(kinds.length).fill(0)
  for (const t of pile.shelf) held[byId[t.id]!.index]!++
  const ready = free.find((t) => held[byId[t.id]!.index] === SET - 1)
  if (ready) return ready

  const rest = pile.rest()
  let key: Tile | undefined
  const frozen: Tile[] = []
  const present = noBits(pile)
  for (const t of rest) {
    add(present, t.id)
    if (t.wrap === 'key') key = t
    if (t.wrap === 'ice') frozen.push(t)
  }
  /** What has to be taken first to get a tile, and the tile itself. */
  const paths: (Bits | undefined)[] = []
  const pathTo = (tile: Tile): Bits => {
    let path = paths[tile.id]
    if (path) return path
    path = paths[tile.id] = noBits(pile)
    add(path, tile.id)
    for (const b of above[tile.id]!) if (has(present, b.id)) join(path, pathTo(pile.tiles[b.id]!))
    // No lock ever lies on the way to the key.
    if (tile.wrap === 'lock' && key) join(path, pathTo(key))
    return path
  }
  // Everything the player can see.
  for (const kind of kinds) kind.seen.length = 0
  const visible: Kind[] = []
  const known = noBits(pile)
  for (const t of rest) {
    if (pile.isSecret(t)) continue
    let hidden = 0
    for (const b of above[t.id]!) if (has(present, b.id)) hidden |= b.mask
    if (hidden === 15) continue
    const kind = byId[t.id]!
    if (!kind.seen.length) visible.push(kind)
    add(known, t.id)
    kind.seen.push(t)
  }
  const plans: { cost: number; path: Bits }[] = []
  // In the order in which the first of each kind is seen.
  for (const kind of visible) {
    const { all, seen } = kind
    const have = held[kind.index]!
    if (seen.length + have < SET) continue
    const path = noBits(pile)
    const left = [...seen]
    for (let need = SET - have; need > 0; need--) {
      // The one with the fewest others in the way.
      let best = 0, fewest = Infinity
      for (let i = 0; i < left.length; i++) {
        const way = pathTo(left[i]!)
        let extra = 0
        for (let w = 0; w < path.length; w++) extra += countBits(way[w]! & ~all[w]! & ~path[w]!)
        if (extra < fewest) { best = i; fewest = extra }
      }
      join(path, pathTo(left.splice(best, 1)[0]!))
    }
    // What stays on the shelf when the set has gone, and what it costs to get there.
    const count = held.slice()
    const own: Tile[] = []
    let size = 0, other = 0, toll = 0
    // Visit just the bits on the path, in the same increasing order as the pile.
    for (let w = 0; w < path.length; w++) for (let bits = path[w]!; bits; bits &= bits - 1) {
      const p = pile.tiles[w * WORD + 31 - Math.clz32(bits & -bits)]!
      size++
      toll += (p.wrap && HELD[p.wrap] || 0) + (pile.isWet(p) ? WET : 0) - (p.wrap === 'key' ? OPENS : 0)
      const otherKind = byId[p.id]!
      if (otherKind === kind) { own.push(p); continue }
      if (!has(known, p.id)) { other++; continue }
      const n = count[otherKind.index]! + 1
      count[otherKind.index] = n % SET
      other += n === SET ? 1 - SET : 1
    }
    for (const f of frozen) if (!has(path, f.id) && own.some((p) => beside(p, f))) toll -= MELTS
    const peak = pile.shelf.length + other + SET - 1 - have
    plans.push({ cost: other * 10 + toll - have * 4 + size * 0.5 + random() * BLUR + (peak >= pile.places ? 60 : 0), path })
  }
  plans.sort((a, b) => a.cost - b.cost)
  const plan = plans[plans.length > 1 && random() < SLIP ? 1 : 0]
  const steps = plan ? free.filter((t) => has(plan.path, t.id)) : []
  const pool = steps.length > 0 ? steps : free
  const worth = (t: Tile): number => held[byId[t.id]!.index]! * 10 + byId[t.id]!.seen.length + random()
  return pool.map((t) => ({ t, w: worth(t) })).reduce((a, b) => (b.w > a.w ? b : a)).t
}
