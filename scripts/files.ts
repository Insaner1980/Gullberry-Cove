import { readdirSync } from 'node:fs'

/** All files below a folder, as sorted paths with forward slashes. */
export const filesIn = (folder: string): string[] => readdirSync(folder, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => `${e.parentPath}/${e.name}`.replaceAll('\\', '/').slice(folder.length + 1))
  .sort()
