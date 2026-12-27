@{
    Sources = @('src', 'tests', 'scripts', 'vite.config.ts', 'vitest.config.ts', 'playwright.config.ts', 'eslint.config.js', 'tools')
    Commands = @{
        tc = @('npm.cmd', 'test')
        full = @('node', 'scripts/web-check.ts', 'full')
        bc = @('node', 'scripts/web-check.ts', 'bc')
        gc = @('node', 'scripts/web-check.ts', 'gc')
        save = @('node', 'scripts/web-check.ts', 'save')
        ui = @('node', 'scripts/web-check.ts', 'ui')
        perf = @('node', 'scripts/web-check.ts', 'perf')
        a11y = @('node', 'scripts/web-check.ts', 'a11y')
        rs = @('node', 'scripts/web-check.ts', 'rs')
    }
}
