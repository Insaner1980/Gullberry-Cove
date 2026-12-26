import { almostLost, at, blankPictures, enter, expect, freeTiles, goOn, open, openLevel, playLevel, press, ready, saved, tapTile, test } from './driver.ts'
import { BACKUP_KEY, SAVE_KEY } from '../../src/save/store.ts'

test('the keyboard alone plays the first level', async ({ page }) => {
  test.setTimeout(Math.max(120_000, test.info().timeout))
  await open(page)
  await playLevel(page, {
    tap: async (p, id) => {
      for (let i = 0; i < 60; i++) {
        if (await p.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset['id']) === String(id)) { await p.keyboard.press('Enter'); return }
        await p.keyboard.press('Tab')
      }
      throw new Error(`Tab never reached tile ${id}`)
    },
  })
  // The card takes the focus, so Enter goes on. The ring shows where it is.
  await expect(page.locator('.end-card .plank.primary:focus-visible')).toBeVisible()
  await page.keyboard.press('Enter')
  await expect(page.locator('.level-title')).toContainText('Level 2')
})

test.describe('with a finger', () => {
  test.use({ hasTouch: true })
  test('the focus ring is never drawn on a card', async ({ page }) => {
    await open(page)
    await playLevel(page, { tap: (p, id) => p.locator(`.tile[data-id="${id}"]`).tap() })
    await expect(page.locator('.end-card .plank.primary')).toBeFocused()
    await expect(page.locator('.end-card :focus-visible')).toHaveCount(0)
  })
})

test('panels keep focus inside and give it back', async ({ page }) => {
  await open(page, './', at(9))
  await page.getByRole('button', { name: 'Finds' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  for (let i = 0; i < 40; i++) await page.keyboard.press('Tab')
  expect(await page.evaluate(() => document.activeElement === document.body || document.activeElement!.closest('dialog') !== null)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Finds' })).toBeFocused()
})

test('settings are applied and remembered', async ({ page }) => {
  await open(page, './', at(9))
  await press(page, 'Settings')
  await page.getByRole('switch', { name: 'High contrast' }).check()
  await page.getByRole('switch', { name: 'Larger text' }).check()
  await page.getByRole('switch', { name: 'Sound', exact: true }).uncheck()
  await page.getByLabel('Animation').selectOption('on')
  await page.reload()
  for (const look of [/high-contrast/, /large-text/, /reduce-motion/]) await expect(page.locator('html')).toHaveClass(look)
  await enter(page)
  await expect(page.getByRole('button', { name: 'Turn sound on' })).toBeVisible()
})

test('starting over asks first and keeps the settings', async ({ page }) => {
  await open(page, './', at(9))
  await press(page, 'Settings')
  await page.getByRole('switch', { name: 'Larger text' }).check()
  await press(page, 'Start over')
  await press(page, 'Keep my island')
  expect((await saved(page)).level).toBe(9)
  await press(page, 'Settings')
  await press(page, 'Start over')
  await press(page, 'Erase and start over')
  await expect(page.locator('.level-title')).toContainText('Level 1')
  expect(await saved(page)).toMatchObject({ level: 1, coins: 0, settings: { largeText: true } })
})

test('with less motion nothing moves by itself', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, './', at(61, { treats: ['rope-coil', 'log-seat'] }))
  await page.waitForTimeout(1500)
  const first = await page.screenshot()
  const repaints = await page.evaluate(async () => {
    const pen = document.querySelector<HTMLCanvasElement>('canvas.life')!.getContext('2d')!
    const clear = pen.clearRect.bind(pen)
    let count = 0
    pen.clearRect = (...args) => { count++; clear(...args) }
    await new Promise<void>((done) => { setTimeout(done, 1200) })
    pen.clearRect = clear
    return count
  })
  expect(repaints).toBe(0)
  expect((await page.screenshot()).equals(first)).toBe(true)
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0)
})

test('the game is complete without Web Audio', async ({ page }) => {
  await page.addInitScript(() => { delete (window as { AudioContext?: unknown }).AudioContext })
  await open(page)
  await playLevel(page)
  await expect(page.locator('.end-card')).toContainText('Next: level 2')
})

test('levels are made without a worker too', async ({ page }) => {
  await page.addInitScript(() => { Object.assign(window, { Worker: class { constructor() { throw new Error('no workers') } } }) })
  await openLevel(page, at(12))
  await expect(page.locator('.tile').first()).toBeVisible()
})

test('blocked storage still gives a playable game', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError') } }) })
  await open(page)
  await expect(page.getByRole('dialog')).toContainText('only be saved for this visit')
  await press(page, 'All right')
  await ready(page)
  await freeTiles(page).first().click()
  await expect(page.locator('.tile.shelved')).toHaveCount(1)
})

test('a full disk is reported and play goes on', async ({ page }) => {
  await openLevel(page, at(12))
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError') } })
  await freeTiles(page).first().click()
  await expect(page.getByRole('dialog')).toContainText('only be saved for this visit')
  await press(page, 'All right')
  await press(page, /^Undo/)
  await expect(page.locator('.tile.shelved')).toHaveCount(0)
})

test('a damaged save falls back to the backup, a newer one is left alone', async ({ page }) => {
  await open(page)
  await page.evaluate(([key, backup, good]) => { localStorage.setItem(key!, '{broken'); localStorage.setItem(backup!, good!) }, [SAVE_KEY, BACKUP_KEY, JSON.stringify(at(8))])
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('Your island was restored')
  await press(page, 'All right')
  await expect(page.locator('.play')).toHaveText('Play level 8Workshop')
  const future = JSON.stringify({ ...at(8), version: 99 })
  await page.evaluate(([key, text]) => localStorage.setItem(key!, text!), [SAVE_KEY, future])
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('Saved by a newer version')
  await press(page, 'All right')
  await ready(page)
  await freeTiles(page).first().click()
  expect(await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY)).toBe(future)
})

test('Gullberry Cove resumes the same move after the rename', async ({ page }) => {
  const { progress } = almostLost(12, { coins: 515 })
  await page.addInitScript((text) => localStorage.setItem('finnvek.patchworkIsland.save.v2', text), JSON.stringify(progress))
  await open(page)
  await expect(page).toHaveTitle('Gullberry Cove')
  await enter(page)
  expect(await saved(page)).toMatchObject({ level: 12, coins: 515, game: progress.game })
  await press(page, /^Undo/)
  const latest = await saved(page)
  expect(latest.game!.pile.lying.length).toBe(progress.game!.pile.lying.length + 1)
  await page.reload()
  await enter(page)
  expect((await saved(page)).game).toEqual(latest.game)
})

test('progress from the trial of this game is taken over', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('patchwork-island-trial', JSON.stringify({ version: 2, level: 14, coins: 515, helpers: { undo: 2, magnet: 5, shuffle: 0 }, treats: ['rope-coil'], muted: true, day: '9999-12-31', days: 3 })))
  await open(page)
  await expect(page.locator('.play')).toHaveText('Play level 14Café')
  await expect(page.locator('.purse')).toHaveText('515')
  await enter(page)
  expect(await saved(page)).toMatchObject({ level: 14, coins: 515, helpers: { undo: 2, magnet: 5, shuffle: 0 }, treats: ['rope-coil'], settings: { muted: true } })
})

test('two windows never overwrite newer progress', async ({ page, context }) => {
  await openLevel(page, at(12))
  const second = await context.newPage()
  await open(second)
  await enter(second)
  await freeTiles(second).first().click()
  await expect(second.locator('.tile.shelved')).toHaveCount(1)
  const newest = await saved(second)
  await freeTiles(page).last().click()
  await expect(page.getByRole('dialog')).toContainText('Continued in another window')
  expect(await saved(page)).toEqual(newest)
  await press(page, 'Go on from it here')
  await expect(page.locator('.play')).toContainText('level 12')
})

test('a slow connection shows the loading text and then the game', async ({ page }) => {
  await page.route('**/art/**', async (route) => { await new Promise((r) => setTimeout(r, 400)); await route.continue() })
  await page.goto('./', { waitUntil: 'commit' })
  await expect(page.locator('#loading')).toBeVisible()
  await ready(page)
})

test.describe('when the connection breaks', () => {
  test.use({ breaks: true })

  test('play goes on with every picture, into the next season too', async ({ page }) => {
    await open(page, './', at(10))
    await page.waitForLoadState('networkidle')
    // Only the connection breaks, not the copies in memory (blob:).
    await page.route(/^https?:/, (route) => route.abort())
    await enter(page)
    expect(await blankPictures(page)).toEqual([])
    await playLevel(page, { tapped: async () => expect(await blankPictures(page)).toEqual([]) })
    await goOn(page)
    expect(await blankPictures(page)).toEqual([])
  })

  test('shuffle keeps all the pictures in memory without a connection', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await openLevel(page, at(12))
    await page.route(/^https?:/, (route) => route.abort())
    await press(page, /^Shuffle/)
    expect((await saved(page)).helpers.shuffle).toBe(0)
    const pictures = page.locator('.tile .face > img:first-child')
    await expect(pictures).toHaveCount(60)
    await expect.poll(() => pictures.evaluateAll((images) =>
      images.every((image) => image instanceof HTMLImageElement && image.src.startsWith('blob:') && image.naturalWidth > 0))).toBe(true)
  })

  test('a level waits for its pictures and says so', async ({ page }) => {
    await page.route('**/art/finds/**', (route) => route.abort())
    await open(page, './', at(16))
    await page.locator('.home .play').click()
    await expect(page.locator('.waiting')).toBeVisible()
    await expect(page.locator('.tile')).toHaveCount(0)
    await page.unroute('**/art/finds/**')
    await ready(page)
    await expect(page.locator('.waiting')).toHaveCount(0)
    expect(await blankPictures(page)).toEqual([])
  })
})

test('a level that is still being made says so', async ({ page }) => {
  // The worker never answers, as on a very slow phone.
  await page.addInitScript(() => { Worker.prototype.postMessage = () => undefined })
  await open(page, './', at(24))
  await page.locator('.home .play').click()
  await expect(page.locator('.waiting')).toHaveText('Packing the next box of finds')
})

test('turning the screen keeps the level', async ({ page }) => {
  const { progress, last } = almostLost(12)
  await openLevel(page, progress)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.table')).toHaveCSS('width', '390px')
  await tapTile(page, last)
  await expect(page.locator('.end-card')).toBeVisible()
})

test('sound starts with the first tap, stays below clipping, and mute silences it', async ({ page }) => {
  test.skip(await page.evaluate(() => !('AudioContext' in window)), 'WebKit for Windows has no Web Audio')
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect as (this: AudioNode, ...a: unknown[]) => unknown
    AudioNode.prototype.connect = function (this: AudioNode, ...a: unknown[]) {
      if (a[0] instanceof AudioDestinationNode) {
        const meter = new AnalyserNode(this.context, { fftSize: 8192 })
        connect.call(this, meter)
        Object.assign(window, { meter })
      }
      return connect.call(this, ...a)
    } as never
  })
  const peak = (): Promise<number> => page.evaluate(() => {
    const { meter } = window as unknown as { meter?: AnalyserNode }
    if (!meter || meter.context.state !== 'running') return 0
    const data = new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(data)
    return data.reduce((m, v) => Math.max(m, Math.abs(v)), 0)
  })
  await open(page)
  expect(await peak()).toBe(0)
  await ready(page)
  await freeTiles(page).first().click()
  let loudest = 0
  for (let i = 0; i < 12; i++) { await page.waitForTimeout(100); loudest = Math.max(loudest, await peak()) }
  expect(loudest).toBeGreaterThan(0.01)
  expect(loudest).toBeLessThan(0.98)
  await expect.poll(peak).toBeGreaterThan(0.0005)
  await press(page, 'Turn sound off')
  await expect.poll(peak, { timeout: 8000 }).toBeLessThan(0.0002)
})
