import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const PROFILES = ['standalone', 'crazygames-basic', 'crazygames-full'] as const
type Profile = (typeof PROFILES)[number]

export default defineConfig(({ mode }) => {
  const profile: Profile = PROFILES.find((p) => p === mode) ?? 'standalone'
  // Only the full build contains any portal code. The other two share the same quiet adapter.
  const adapter = profile === 'crazygames-full' ? 'crazygames' : 'standalone'
  return {
    base: './',
    resolve: { alias: { '#platform': fileURLToPath(new URL(`./src/platform/${adapter}.ts`, import.meta.url)) } },
    server: { port: 5178, strictPort: true },
    worker: { format: 'es' },
    build: {
      outDir: `dist/${profile}`,
      emptyOutDir: true,
      sourcemap: process.env.COVE_COVERAGE === '1' ? 'hidden' : false,
      minify: process.env.COVE_COVERAGE === '1' ? false : undefined,
      target: 'es2023',
      assetsInlineLimit: 0,
      modulePreload: { polyfill: false },
    },
  }
})
