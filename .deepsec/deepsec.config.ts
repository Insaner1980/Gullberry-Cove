import { defineConfig } from 'deepsec/config'

export default defineConfig({
  projects: [{
    id: 'gullberry-cove',
    root: '..',
    promptAppend: 'Read-only defensive review of the local browser game. Focus on save integrity, recovery across versions and safe handling of CrazyGames data. Do not exercise external services or run exploits.',
  }],
})
