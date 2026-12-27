/** Takes pictures of the main screens in three sizes. Usage: node scripts/shoot.ts <folder> [screen] [size] [folder of the build] */
import { mkdirSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { chromium, type Page } from '@playwright/test'
import { TREATS } from '../src/content/seasons.ts'
import { FINDS } from '../src/puzzle/levels.ts'
import type { Progress } from '../src/save/progress.ts'
import { ALL_TOLD, almostLost, ALMOST_NEW, almostWon, at, endWith, enter, open, tapIsland, toNext } from './player.ts'
import { serveFolder } from './serve.ts'

const [out = 'reports/shots', only = '', size = '', build = 'dist/standalone'] = process.argv.slice(2)
const VIEWPORTS: Record<string, [number, number]> = { desktop: [1280, 720], phone: [390, 844], landscape: [844, 390] }
const treats = (count: number): string[] => TREATS.slice(0, count).map((t) => t.id)
const nearly = almostLost(12)
const thankful = almostWon(9, { wish: { who: 'otto', find: 'bell', sets: 2, made: 2, story: true } }), present = almostWon(10), plain = almostWon(15)
const SCREENS: Record<string, { save?: Progress; run?: (page: Page) => Promise<void> }> = {
  'first-level': { run: (p) => p.waitForTimeout(1200) },
  'level-12': { save: at(12), run: enter },
  'level-36-ice': { save: at(36), run: enter },
  'level-45': { save: at(45), run: enter },
  'level-50-lock': { save: at(50), run: enter },
  'level-65-tide': { save: at(65), run: enter },
  'home-summer': { save: at(11, { treats: treats(6) }) },
  'home-winter': { save: at(31, { treats: treats(20) }) },
  'home-lights': { save: at(41, { treats: treats(28) }) },
  'home-night': { save: at(61, { treats: treats(40) }) },
  'home-evening': { save: at(91, { treats: treats(48) }) },
  'home-mist': { save: at(101, { treats: treats(48) }) },
  finds: { save: at(38, { finds: Object.fromEntries(FINDS.map((id, i) => [id, i % 13])) }), run: (p) => p.getByRole('button', { name: 'Finds' }).click() },
  shop: { save: at(20, { coins: 600, treats: treats(3) }), run: (p) => p.getByRole('button', { name: /^Shop/ }).click() },
  settings: { save: at(5), run: (p) => p.getByRole('button', { name: 'Settings' }).click() },
  present: { save: at(8, { day: '', days: 6 }) },
  lost: { save: nearly.progress, run: endWith(nearly.last, (p) => p.locator('.end-card').waitFor()) },
  won: { save: thankful.progress, run: endWith(thankful.last, toNext) },
  thanks: { save: thankful.progress, run: endWith(thankful.last, (p) => p.getByRole('button', { name: 'You’re welcome' }).waitFor()) },
  crate: { save: present.progress, run: endWith(present.last, (p) => p.locator('.crate').waitFor()) },
  opened: { save: present.progress, run: endWith(present.last, toNext) },
  mended: { save: { ...thankful.progress, finds: ALMOST_NEW }, run: endWith(thankful.last, (p) => p.locator('.mended').waitFor()) },
  places: { save: plain.progress, run: endWith(plain.last, toNext) },
  house: { save: at(6), run: async (p) => { await p.waitForTimeout(1700); await tapIsland(p, [842, 440]) } },
  moving: { save: at(28, { treats: treats(12) }), run: async (p) => { await p.getByRole('button', { name: /^Shop/ }).click(); await p.locator('dialog .as-new').first().click() } },
  'home-everyone': { save: at(38, { told: ALL_TOLD }) },
}

const failures: string[] = []
mkdirSync(out, { recursive: true })
await using server = await serveFolder(build, 0)
const { port } = server.address() as AddressInfo
await using browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] })
await Promise.all(Object.entries(VIEWPORTS).filter(([n]) => n.includes(size)).map(async ([view, [width, height]]) => {
  for (const [name, { save, run }] of Object.entries(SCREENS).filter(([n]) => n.includes(only))) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width > 900 ? 1 : 2, hasTouch: view !== 'desktop' })
    const page = await context.newPage()
    page.setDefaultTimeout(15_000)
    page.on('console', (m) => { if (m.type() === 'error') failures.push(`${name} ${view}: ${m.text()}`); else if (m.type() === 'warning') console.warn(`${name} ${view}: ${m.text()}`) })
    page.on('pageerror', (e) => failures.push(`${name} ${view}: ${e.message}`))
    try {
      await open(page, `http://127.0.0.1:${port}/`, save)
      await run?.(page)
      await page.waitForTimeout(1800)
      await page.screenshot({ path: `${out}/${name}-${view}.jpg`, type: 'jpeg', quality: 86 })
    } catch (error) { failures.push(`${name} ${view}: ${(error as Error).message.split('\n')[0]}`) }
    await context.close()
  }
}))
if (failures.length) {
  console.error(failures.join('\n'))
  process.exitCode = 1
}
