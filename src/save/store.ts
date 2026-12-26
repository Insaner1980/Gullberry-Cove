import type { KeyValueStore } from '../platform/platform.ts'
import { clean, freshProgress, VERSION, type Progress } from './progress.ts'

export const SAVE_KEY = 'finnvek.gullberryCove.save.v2'
export const BACKUP_KEY = `${SAVE_KEY}.backup`
/** Read progress from before the rename until the first successful save. */
const PREVIOUS_KEY = 'finnvek.patchworkIsland.save.v2'
/** Where the trial of this game kept its progress. */
const TRIAL_KEY = 'patchwork-island-trial'
const BACKUP_EVERY = 10

type Notice = 'restored' | 'future' | 'volatile'

function read(text: string | null): Progress | 'future' | undefined {
  try {
    const data: unknown = JSON.parse(text ?? '')
    if (typeof data !== 'object' || data === null) return undefined
    return Number((data as { version?: unknown }).version) > VERSION ? 'future' : clean(data)
  } catch { return undefined }
}

/** Keeps the progress. The newest save wins when the game is open in two windows. */
export class Store {
  readonly progress: Progress
  notice: Notice | undefined
  /** Progress can no longer be written. */
  onVolatile: () => void = () => undefined
  /** Another window has gone further. This one no longer writes. */
  onBehind: () => void = () => undefined
  private readonly storage: KeyValueStore
  private writable = true
  private lastWritten: string | null = null
  private migrating = false

  constructor(storage: KeyValueStore) {
    this.storage = storage
    this.progress = this.load()
  }
  private load(): Progress {
    try {
      let text = this.storage.get(SAVE_KEY)
      if (text === null) {
        const backup = read(this.storage.get(BACKUP_KEY))
        if (backup && backup !== 'future') {
          this.notice = 'restored'
          return backup
        }
        text = this.storage.get(PREVIOUS_KEY)
        this.migrating = text !== null || this.storage.get(`${PREVIOUS_KEY}.backup`) !== null
      }
      const found = read(text)
      if (found === 'future') {
        this.writable = false
        this.notice = 'future'
        return freshProgress()
      }
      if (found) return found
      const other = read(this.storage.get(this.migrating ? `${PREVIOUS_KEY}.backup` : text === null ? TRIAL_KEY : BACKUP_KEY))
      if (!other || other === 'future') return freshProgress()
      if (text !== null || this.migrating) this.notice = 'restored'
      return other
    } catch {
      this.writable = false
      this.notice = 'volatile'
      return freshProgress()
    }
  }

  save(reset = false): void {
    if (!this.writable) return
    let previous: string | null
    try {
      previous = this.currentSave()
      if (this.behind(previous)) return
      this.progress.revision++
      const text = JSON.stringify(this.progress)
      this.storage.set(SAVE_KEY, text)
      this.lastWritten = text
    } catch {
      this.writable = false
      this.onVolatile()
      return
    }
    if (reset || this.migrating) {
      try { this.storage.set(BACKUP_KEY, this.lastWritten) } catch { /* The main save succeeded. */ }
      this.migrating = false
    } else if (this.progress.revision % BACKUP_EVERY === 0 && previous && typeof read(previous) === 'object') {
      try { this.storage.set(BACKUP_KEY, previous) } catch { /* The main save succeeded. */ }
    }
    if (reset) for (const key of [PREVIOUS_KEY, `${PREVIOUS_KEY}.backup`, TRIAL_KEY]) {
      try { if (this.storage.get(key) !== null) this.storage.set(key, '') } catch { /* Earlier storage may be unavailable. */ }
    }
  }
  private currentSave(): string | null {
    return this.storage.get(SAVE_KEY) ?? (this.migrating ? this.storage.get(PREVIOUS_KEY) : null)
  }
  behind(previous?: string | null): boolean {
    if (!this.writable) return false
    try {
      const text = previous === undefined ? this.currentSave() : previous
      if (!text || text === this.lastWritten) return false
      const { version, revision } = JSON.parse(text) as Partial<Progress>
      const conflict = this.lastWritten !== null && Number(revision) === this.progress.revision
      if (!(conflict || Number(version) > VERSION || Number(revision) > this.progress.revision)) return false
    } catch { return false }
    this.writable = false
    this.onBehind()
    return true
  }
  /** Forgets everything but the settings. */
  reset(): void {
    const { settings, revision } = this.progress
    Object.assign(this.progress, freshProgress(), { settings, revision })
    this.save(true)
  }
}
