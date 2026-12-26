/** Makes levels as the game does and lets the careful player try each one many times. Shows whether the difficulty rises evenly.
 * Ease below zero shows the levels of a player who wins easily.
 * Usage: node scripts/tune-levels.ts [first] [last] [step] [ease] */
import { makeLevel, moodOf, planFor, target, winRate } from '../src/puzzle/levels.ts'

const [first = '1', last = '30', step = '1', ease = '0'] = process.argv.slice(2)
const stride = Number(step)
if (!Number.isSafeInteger(stride) || stride <= 0) throw new Error('Step must be a positive integer')
for (let n = Number(first); n <= Number(last); n += stride) {
  const begin = performance.now()
  const level = makeLevel(n, Number(ease))
  const ms = performance.now() - begin
  const plan = planFor(n, Number(ease))
  console.log(`${n}`.padStart(4), moodOf(n).padEnd(6), `wanted ${Math.round(target(n, Number(ease)) * 100)}%`.padEnd(12), `won ${Math.round(winRate(level, 100, 5000) * 100)}%`.padEnd(9),
    `${level.tiles.length} tiles, ${plan.layers.length} layers, ${plan.kinds} kinds, ${plan.shape}, ${plan.parcels} parcels, ${plan.ropes} ropes, gull ${plan.gull}, ${plan.ice} ice, ${plan.locks} locks${plan.tide ? ', tide' : ''}, made in ${Math.round(ms)} ms`)
}
