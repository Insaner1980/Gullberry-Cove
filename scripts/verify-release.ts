/** Opens the finished ZIPs, checks what is inside and plays the first level of the extracted game from a nested address. */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import type { AddressInfo } from 'node:net'
import { chromium } from '@playwright/test'
import { unzipSync } from 'fflate'
import { RELEASES } from './package.ts'
import { open, playLevel, ready, watchFaults } from './player.ts'
import { serveFolder } from './serve.ts'

const LIMITS = { files: 300, total: 15e6, start: 5e6 }
const problems: string[] = []
const summary: Record<string, unknown>[] = []
await using browser = await chromium.launch({ channel: 'msedge' })

for (const { profile, zip } of RELEASES) {
  const archive = readFileSync(zip)
  const files = unzipSync(archive)
  const names = Object.keys(files)
  // Our packages contain only relative file names with forward slashes.
  for (const name of names) {
    if (/[\\:]/.test(name) || name.split('/').some((part) => !part || part === '.' || part === '..')) {
      throw new Error(`Invalid archive path in ${profile}`)
    }
  }
  const fail = (text: string): void => { problems.push(`${profile}: ${text}`) }
  const text = (pattern: RegExp): string => names.filter((n) => pattern.test(n)).map((n) => new TextDecoder().decode(files[n])).join('\n')
  const total = names.reduce((sum, n) => sum + files[n]!.length, 0)

  if (!names.includes('index.html')) fail('index.html is not at the root')
  if (!names.includes('THIRD-PARTY-NOTICES.txt')) fail('the font licences are missing')
  if (!text(/^index\.html$/).includes('<title>Gullberry Cove</title>')) fail('unexpected game title')
  if (!text(/^THIRD-PARTY-NOTICES\.txt$/).startsWith('Gullberry Cove\n')) fail('unexpected title in the notices')
  if (names.length > LIMITS.files) fail(`${names.length} files`)
  if (total > LIMITS.total) fail(`${total} bytes`)
  for (const n of names) if (/\.map$|\.ts$|test|fixture|witness|\.md$/i.test(n)) fail(`${n} does not belong in a release`)
  const code = text(/\.(js|html|css)$/)
  for (const [what, pattern] of [['a portal kit', /crazygames|requestAd|adStarted|rewarded|watch an ad/i], ['a source map', /sourceMappingURL/], ['a tracker', /google-analytics|gtag|sentry|posthog/i], ['a local path', /[A-Z]:[\\/]+(Dev|Users)/], ['a debugger stop', /\bdebugger\b/]] as const) if (pattern.test(code)) fail(`contains ${what}`)
  const links = [...new Set(code.match(/https?:\/\/[^\s"'`)<>]+/g) ?? [])].filter((u) => !u.startsWith('http://www.w3.org/'))
  if (links.length > 0) fail(`outside addresses: ${links.join(', ')}`)
  if (/(?:src|href)="\/|url\(["']?\//.test(code)) fail('an address starts from the site root')

  // A clean folder and a deep address, the way a portal serves the game.
  const folder = mkdtempSync(join(tmpdir(), 'gullberry-cove-'))
  try {
    for (const n of names) { mkdirSync(dirname(join(folder, n)), { recursive: true }); writeFileSync(join(folder, n), files[n]!) }
    await using server = await serveFolder(folder, 0, '/portal/game-files/v1/')
    const { port } = server.address() as AddressInfo
    await using context = await browser.newContext({ viewport: { width: 907, height: 510 } })
    const page = await context.newPage()
    watchFaults(page, fail)
    page.on('response', (r) => { if (r.status() >= 400) fail(`${r.status()} ${r.url()}`) })
    page.on('request', (r) => { if (r.url().startsWith('http') && !r.url().includes(`:${port}/portal/game-files/v1/`)) fail(`request to ${r.url()}`) })
    await page.addInitScript(() => {
      performance.setResourceTimingBufferSize(500)
      new MutationObserver((_, watch) => { if (document.querySelector('.board[aria-busy="false"]')) { performance.mark('playable'); watch.disconnect() } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-busy'] })
    })
    const begin = performance.now()
    await open(page, `http://127.0.0.1:${port}/portal/game-files/v1/index.html`)
    await ready(page)
    const canPlay = Math.round(performance.now() - begin)
    // Resource timings are available only after downloads finish.
    await page.waitForLoadState('networkidle')
    // The rest of the pictures come in the background once the player can play. They do not count.
    const start = await page.evaluate(() => {
      const playable = performance.getEntriesByName('playable')[0]!.startTime
      const files = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')] as PerformanceResourceTiming[]
      return files.filter((f) => f.startTime < playable).reduce((sum, f) => sum + f.encodedBodySize, 0)
    })
    if (start > LIMITS.start) fail(`${start} bytes before the first move`)
    await playLevel(page)
    // Everything that is still on its way must arrive before the connection goes away.
    await page.waitForLoadState('networkidle')
    summary.push({ profile, zip, zipBytes: archive.length, files: names.length, bytes: total, bytesBeforeFirstMove: start, firstMoveAfterMs: canPlay })
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}
mkdirSync('reports', { recursive: true })
writeFileSync('reports/release.json', `${JSON.stringify(summary, null, 1)}\n`)
console.table(summary)
if (problems.length > 0) {
  console.error([...new Set(problems)].join('\n'))
  process.exitCode = 1
} else console.log('Both releases pass.')
