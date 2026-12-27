/** Combine Edge and Vitest execution counts by original source location. */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mergeScriptCovs } from '@bcoe/v8-coverage'
import { createCoverageMap } from '@vitest/istanbul-lib-coverage'
import { create, createContext } from '@vitest/istanbul-lib-report'
import { convert } from 'ast-v8-to-istanbul'
import { parseSync } from 'vite'

const read = (file) => JSON.parse(readFileSync(file, 'utf8'))
const coverageMap = createCoverageMap(read('coverage/coverage-final.json'))
const scripts = readdirSync('test-results', { recursive: true })
  .filter((name) => name.endsWith(sep + 'coverage.json'))
  .flatMap((name) => read(join('test-results', name)))

// Each build has its own offsets. Merge repeated visits before mapping back to TypeScript.
const browser = createCoverageMap()
for (const [file, runs] of Object.entries(Object.groupBy(scripts, (s) => s.url))) {
  const code = readFileSync(file, 'utf8')
  const coverage = mergeScriptCovs(runs)
  coverage.url = pathToFileURL(file).href
  const { program, errors } = parseSync(file, code, { preserveParens: false })
  assert.deepEqual(errors, [])
  const mapped = await convert({ coverage, code, ast: program, sourceMap: read(file + '.map') })
  browser.merge(mapped)
}
assert(browser.fileCoverageFor(resolve('src/ui/play.ts')).toSummary().lines.covered > 0, 'Missing gameplay coverage')
assert(browser.fileCoverageFor(resolve('src/platform/crazygames.ts')).toSummary().lines.covered > 0, 'Missing portal coverage')
coverageMap.merge(browser)
const context = createContext({ dir: process.argv[2], coverageMap })
create('lcovonly').execute(context)
create('text-summary').execute(context)
