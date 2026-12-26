import type { Page } from '@playwright/test'
import { almostLost, at, expect, openLevel, press, saved, tapTile, test } from './driver.ts'

const KIT = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
test.use({ allowed: KIT })

/** Answers the kit address with a stand-in, so nothing reaches the portal. */
async function stand(page: Page, ad: string): Promise<void> {
  await page.route(KIT, (route) => route.fulfill({ contentType: 'text/javascript', body: `
    window.calls = []
    window.CrazyGames = { SDK: {
      init: async () => {}, data: { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) },
      game: { settings: {}, gameplayStart: () => calls.push('start'), gameplayStop: () => calls.push('stop'), addSettingsChangeListener() {} },
      ad: { requestAd: (kind, cb) => { calls.push(kind); ${ad} } } } }` }))
}
const calls = (page: Page): Promise<string[]> => page.evaluate(() => (window as unknown as { calls: string[] }).calls)
/** The free rescue is used and there are no coins. */
async function loseAgain(page: Page): Promise<void> {
  const { progress, last } = almostLost(12, { coins: 0, rescues: 1 })
  await openLevel(page, progress)
  expect((await calls(page)).at(-1)).toBe('start')
  await tapTile(page, last)
  await expect(page.locator('.end-card')).toBeVisible()
  expect((await calls(page)).at(-1)).toBe('stop')
}

test('switching tabs does not end gameplay', async ({ page }) => {
  await stand(page, '')
  await openLevel(page, at(4))
  await page.evaluate(() => {
    for (const hidden of [true, false]) {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
      document.dispatchEvent(new Event('visibilitychange'))
    }
  })
  expect(await calls(page)).toEqual(['start'])
})

test('a finished ad makes room on the shelf once, and play is reported', async ({ page }) => {
  await stand(page, 'cb.adStarted(); setTimeout(() => { cb.adFinished(); cb.adFinished() }, 300)')
  await loseAgain(page)
  expect(await calls(page)).not.toContain('rewarded')
  await press(page, 'Watch an ad and go on')
  await expect(page.locator('.end-card')).toHaveCount(0)
  await expect(page.locator('.tile.shelved')).toHaveCount(4)
  expect(await saved(page)).toMatchObject({ coins: 0, game: { rescues: 2 } })
  expect((await calls(page)).at(-1)).toBe('start')
})
test('without an ad the level can still be tried again', async ({ page }) => {
  await stand(page, "cb.adError('none')")
  await loseAgain(page)
  await press(page, 'Watch an ad and go on')
  await expect(page.getByRole('button', { name: /Watch an ad/ })).toHaveCount(0)
  await press(page, 'Try again')
  await expect(page.locator('.end-card')).toHaveCount(0)
  await expect(page.locator('.tile.shelved')).toHaveCount(0)
})
