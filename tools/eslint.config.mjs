import project from '../eslint.config.js'

// Only the Windows runner has the shared installation. Keep its rules mandatory there.
const shared = process.platform === 'win32' ? (await import('file:///C:/Dev/Web-check/tools/eslint.config.mjs')).default : []
export default [...shared, ...project]
