import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, lstatSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { dirname, join, resolve } from 'node:path'
import { chromium } from '@playwright/test'
import { at, enter, open, watchFaults } from './player.ts'
import { serveFolder } from './serve.ts'

const [check, axePath] = process.argv.slice(2)
const root = realpathSync('.')
const npm = (script: string, ...args: string[]): void => {
  const command = ['run', script, ...(args.length ? ['--', ...args] : [])]
  console.log('> npm ' + command.join(' '))
  // On Windows, run npm's JS entry point without passing arguments through cmd.exe.
  if (process.platform === 'win32') {
    const cli = process.env.npm_execpath ?? join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js')
    execFileSync(process.execPath, [cli, ...command], { stdio: 'inherit' })
  } else execFileSync(join(dirname(process.execPath), 'npm'), command, { stdio: 'inherit' })
}
const unit = (...suites: string[]): void => {
  execFileSync(process.execPath, ['node_modules/vitest/vitest.mjs', 'run', ...suites.map((s) => 'tests/unit/' + s + '.test.ts')], { stdio: 'inherit' })
}

if (check === 'gc') {
  npm('validate:content')
  unit('puzzle', 'maker', 'records', 'island')
} else {
  assert(check && ['bc', 'full', 'rs', 'save', 'ui', 'perf', 'a11y', 'coverage'].includes(check))
  if (check === 'save') unit('store', 'puzzle', 'records', 'platform')
  // Playwright and the packaging scripts write to fixed paths. Keep those paths inside this run.
  mkdirSync('reports/web', { recursive: true })
  const parent = realpathSync('reports/web')
  assert.equal(parent, join(root, 'reports', 'web'))
  const temp = mkdtempSync(join(parent, 'cove-'))
  try {
    for (const item of ['package.json', 'index.html', 'tsconfig.json', 'vite.config.ts', 'playwright.config.ts', 'vitest.config.ts',
      'src', 'public', 'scripts', 'tests', 'node_modules/@fontsource-variable']) {
      cpSync(item, join(temp, item), { recursive: true, filter: (path) => {
        assert.equal(realpathSync(path), resolve(path), 'Unexpected link: ' + path)
        return true
      } })
    }
    process.chdir(temp)
    if (check === 'full') npm('test:e2e', '--workers=3')
    if (['bc', 'rs', 'full'].includes(check)) {
      npm('package')
      if (check === 'bc') npm('build:crazygames-full')
      else npm('verify:release')
    } else if (check === 'coverage') {
      npm('test', '--coverage', '--coverage.include=src/**/*.ts', '--coverage.reporter=json')
      process.env.COVE_COVERAGE = '1'
      npm('test:e2e', '--workers=3', 'comfort.spec.ts', 'guide.spec.ts', 'living.spec.ts', 'logbook.spec.ts', 'play.spec.ts', 'portal.spec.ts')
      execFileSync(process.execPath, ['scripts/coverage.mjs', join(parent, 'coverage')], { stdio: 'inherit' })
    } else if (check === 'ui') {
      npm('test:e2e', 'layout.spec.ts', 'guide.spec.ts')
    } else if (check === 'save') {
      npm('test:e2e', '--workers=3', '--grep', 'save|storage|full disk|windows|reload|remembered|starting over|closed|rename|trial|daily|reopening')
    } else {
      npm('build:standalone')
      if (check === 'perf') npm('measure')
      else await accessibility()
    }
  } finally {
    process.chdir(root)
    assert.equal(dirname(realpathSync(temp)), parent)
    assert(!lstatSync(temp).isSymbolicLink())
    rmSync(temp, { recursive: true })
  }
}

async function accessibility(): Promise<void> {
  assert(axePath)
  await using server = await serveFolder('dist/standalone', 0)
  await using browser = await chromium.launch({ channel: 'msedge' })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const problems: string[] = []
  watchFaults(page, (text) => problems.push(text))
  await open(page, 'http://127.0.0.1:' + (server.address() as AddressInfo).port, at(9))
  await page.addScriptTag({ path: axePath })
  const audit = async (screen: string): Promise<void> => {
    const result = await page.evaluate(async () => {
      type Rule = { id: string; nodes: { target: string[]; failureSummary: string }[] }
      type Axe = { run(document: Document, options: object): Promise<{ passes: Rule[]; incomplete: Rule[]; violations: Rule[] }> }
      await document.fonts.ready
      const { passes, incomplete, violations } = await (window as unknown as { axe: Axe }).axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
      return { passed: passes.length, review: incomplete.map((r) => r.id),
        failed: violations.map((r) => ({ rule: r.id, targets: r.nodes.map(({ target, failureSummary }) => ({
          target, failureSummary, classes: document.querySelector(target[0]!)?.className,
        })) })) }
    })
    console.log(screen, JSON.stringify(result, null, 2))
    assert(result.passed > 0)
    for (const failure of result.failed) problems.push(screen + ': ' + failure.rule)
  }
  await audit('Island')
  const settings = page.getByRole('button', { name: 'Settings' })
  await settings.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  assert(await dialog.evaluate((box) => box.contains(document.activeElement)))
  await audit('Settings')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert(await settings.evaluate((button) => button === document.activeElement))
  await enter(page)
  await audit('Level')
  assert.deepEqual(problems, [])
}
