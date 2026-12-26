import { defineConfig } from '@playwright/test'

/** The nested path proves that the build does not depend on the root of a site. */
const NESTED = 'http://127.0.0.1:4173/games/gullberry-cove/'
const PORTAL = 'http://127.0.0.1:4174/games/gullberry-cove/'

/** Edge is the everyday browser. Chrome and WebKit repeat the same tests: `npm run test:e2e:chrome` and `npm run test:e2e:webkit`. */
const BROWSERS = {
  edge: { use: { channel: 'msedge' } },
  chrome: { use: { channel: 'chrome' } },
  // WebKit for Windows paints without the graphics card, so it gets more time. The checks are the same.
  webkit: { use: { browserName: 'webkit', actionTimeout: 20_000 }, timeout: 240_000, expect: { timeout: 20_000 } },
} as const

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  workers: 6,
  timeout: 60_000,
  reporter: [['list'], ['json', { outputFile: 'reports/e2e.json' }]],
  use: { baseURL: NESTED, viewport: { width: 1280, height: 720 }, actionTimeout: 6000 },
  projects: Object.entries(BROWSERS).flatMap(([browser, settings]) => [
    { ...settings, name: `${browser}-game`, testIgnore: '**/portal.spec.ts' },
    { ...settings, name: `${browser}-portal`, testMatch: '**/portal.spec.ts', use: { ...settings.use, baseURL: PORTAL } },
  ]),
  webServer: [
    { command: 'node scripts/serve.ts dist/standalone 4173 /games/gullberry-cove/', url: NESTED, reuseExistingServer: false },
    { command: 'node scripts/serve.ts dist/crazygames-full 4174 /games/gullberry-cove/', url: PORTAL, reuseExistingServer: false },
  ],
})
