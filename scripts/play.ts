/** Plays the built game like a person: real clicks on what is on the screen, one level after another.
 * In the first level the page is closed and opened again in the middle.
 * Usage: node scripts/play.ts [first level] [last level] [width] [height] [port] [folder for pictures] */
import type { AddressInfo } from 'node:net'
import { chromium } from '@playwright/test'
import { at, enter, goOn, open, playLevel, saved, watchFaults } from './player.ts'
import { serveFolder } from './serve.ts'

const [first = '1', last = '3', width = '1270', height = '633', port = '4720', pictures] = process.argv.slice(2)
await using server = await serveFolder('dist/standalone', Number(port))
await using browser = await chromium.launch({ channel: 'msedge', args: ['--use-angle=d3d11'] })
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(height) } })
page.setDefaultTimeout(15_000)
const faults: string[] = []
watchFaults(page, (text) => faults.push(text))
const picture = async (name: string): Promise<void> => { if (pictures) await page.screenshot({ path: `${pictures}/${name}-${width}.png` }) }
const address = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`

try {
  await open(page, address, at(Number(first)))
  if (pictures) await page.waitForTimeout(1200)
  await picture('home')
  await enter(page)
  for (let level = Number(first); level <= Number(last); level++) {
    await picture(`play-${level}`)
    const { taps, losses } = await playLevel(page, {
      full: () => picture(`lost-${level}`),
      tapped: async (count) => {
        if (count === 10) await picture(`middle-${level}`)
        if (count !== 7 || level !== Number(first)) return
        const { game } = await saved(page)
        await open(page, address)
        await enter(page)
        if (JSON.stringify((await saved(page)).game) !== JSON.stringify(game)) faults.push('The level did not go on from the same tile')
        if (await page.locator('.tile.shelved').count() !== game!.pile.shelf.length) faults.push('The shelf looks different after opening again')
      },
    })
    if (pictures) await page.waitForTimeout(500)
    console.log(`Level ${level} at ${width}: ${taps} taps, full shelf ${losses} times, "${await page.locator('.end-card h2').textContent()}"`)
    await picture(`won-${level}`)
    if (level === Number(last)) break
    await goOn(page)
  }
} catch (error) { faults.push((error as Error).message); await picture('fault') }
console.log(faults.length > 0 ? `FAULT ${faults.join('\n')}` : 'No faults')
if (faults.length) process.exitCode = 1
