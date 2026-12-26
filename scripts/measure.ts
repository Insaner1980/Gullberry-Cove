/** Measures cold start, reaction time, frame rate and memory over several levels. Writes reports/performance.json. */
import { mkdirSync, writeFileSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { chromium, type Page } from '@playwright/test'
import { TREATS } from '../src/content/seasons.ts'
import type { Progress } from '../src/save/progress.ts'
import { ALL_TOLD, at, enter, goOn, open, playLevel, tapTile, watchFaults } from './player.ts'
import { serveFolder } from './serve.ts'

const LEVELS = 6
await using server = await serveFolder('dist/standalone', 0)
const { port } = server.address() as AddressInfo
await using browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11', '--js-flags=--expose-gc', '--enable-precise-memory-info'] })

const problems: string[] = []
async function start(progress?: Progress, throttle = false): Promise<{ page: Page; ms: number }> {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 } })).newPage()
  watchFaults(page, (text) => problems.push(text))
  if (throttle) {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 10e6 / 8, uploadThroughput: 3e6 / 8 })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  }
  const begin = performance.now()
  await open(page, `http://127.0.0.1:${port}/`, progress)
  return { page, ms: Math.round(performance.now() - begin) }
}
const frames = (page: Page): Promise<{ fps: number; p99FrameMs: number; maxFrameMs: number }> => page.evaluate(async () => {
  const gaps: number[] = []
  let last = performance.now()
  const end = last + 4000
  while (last < end) { const now = await new Promise<number>((r) => requestAnimationFrame(r)); gaps.push(now - last); last = now }
  gaps.sort((a, b) => a - b)
  return {
    fps: Math.round(1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length)),
    p99FrameMs: Math.round(gaps[Math.ceil(gaps.length * 0.99) - 1]!),
    maxFrameMs: Math.round(gaps.at(-1)!),
  }
})
const memory = (page: Page): Promise<{ heapMb: number; nodes: number; canvases: number }> => page.evaluate(() => {
  (globalThis as { gc?: () => void }).gc?.()
  return { heapMb: Math.round((performance as unknown as { memory: { usedJSHeapSize: number } }).memory.usedJSHeapSize / 1e5) / 10, nodes: document.querySelectorAll('*').length, canvases: document.querySelectorAll('canvas').length }
})

const cold = await start()
await cold.page.close()
const slow = await start(undefined, true)
await slow.page.close()

const { page } = await start(at(61, { treats: TREATS.map((t) => t.id), told: ALL_TOLD }))
const island = await frames(page)
await enter(page)
const level = await frames(page)
await page.close()

const long = await start(at(4))
await enter(long.page)
const reaction: number[] = []
let first: Awaited<ReturnType<typeof memory>> | undefined
for (let n = 0; n < LEVELS; n++) {
  await playLevel(long.page, {
    tap: async (p, id) => {
      // Measure one tile press through the following frame callback and task.
      await p.evaluate(() => {
        performance.clearMeasures('tile')
        document.querySelector('.table')!.addEventListener('pointerdown', () => {
          const start = performance.now()
          requestAnimationFrame(() => setTimeout(() => performance.measure('tile', { start })))
        }, { once: true, capture: true })
      })
      await tapTile(p, id)
      const sample = await p.waitForFunction(() => performance.getEntriesByName('tile')[0])
      reaction.push(await sample.evaluate((entry) => entry!.duration))
      await sample.dispose()
      // Keep the same input cadence as earlier measurements.
      await p.waitForTimeout(110)
    },
  })
  if (n === 0) first = await memory(long.page)
  if (n === LEVELS - 1) break
  await goOn(long.page)
}
const last = await memory(long.page)
reaction.sort((a, b) => a - b)
const report = { coldStartMs: cold.ms, slowStartMs: slow.ms, slowProfile: '10 Mbit/s, 60 ms, four times slower processor', island, level, medianReactionMs: Math.round(reaction[Math.floor(reaction.length / 2)]!), slowestReactionMs: Math.round(reaction.at(-1)!), afterOneLevel: first, afterAllLevels: { levels: LEVELS, ...last }, problems }
mkdirSync('reports', { recursive: true })
writeFileSync('reports/performance.json', `${JSON.stringify(report, null, 1)}\n`)
console.log(report)
if (problems.length > 0) process.exitCode = 1
