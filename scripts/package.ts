/** Standalone and Basic share a build. Keep both delivery names and output folders. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { zipSync, type Zippable } from 'fflate'
import { build } from 'vite'
import { filesIn } from './files.ts'

export const RELEASES = [
  { profile: 'standalone', zip: 'release/Gullberry-Cove-Standalone.zip' },
  { profile: 'crazygames-basic', zip: 'release/Gullberry-Cove-CrazyGames-Basic.zip' },
] as const

const notice = (): string => {
  const font = (name: string): string => readFileSync(`node_modules/@fontsource-variable/${name}/LICENSE`, 'utf8').trim()
  return ['Gullberry Cove', 'This game contains the two typefaces below. Everything else was made for the game.',
    `Bitter\n\n${font('bitter')}`, `Atkinson Hyperlegible Next\n\n${font('atkinson-hyperlegible-next')}`].join('\n\n---\n\n') + '\n'
}

if (import.meta.main) {
  mkdirSync('release', { recursive: true })
  const output = RELEASES.map(({ profile }) => ({ dir: `dist/${profile}` }))
  await build({ mode: 'standalone', logLevel: 'warn', build: { rolldownOptions: { output } } })
  const licences = notice()
  for (const { dir } of output) writeFileSync(`${dir}/THIRD-PARTY-NOTICES.txt`, licences)
  const folder = output[0]!.dir
  const entries: Zippable = {}
  // Pictures and fonts are compressed already, so they are only stored.
  for (const file of filesIn(folder)) entries[file] = [readFileSync(`${folder}/${file}`), { level: /\.(webp|png|woff2)$/.test(file) ? 0 : 9, mtime: new Date(2026, 0, 1) }]
  const bytes = zipSync(entries)
  for (const { zip } of RELEASES) {
    writeFileSync(zip, bytes)
    console.log(`${zip}: ${Object.keys(entries).length} files, ${(bytes.length / 1e6).toFixed(2)} MB`)
  }
}
