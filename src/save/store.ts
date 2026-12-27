import type { KeyValueStore } from '../platform/platform.ts'
import { clean, freshProgress, VERSION, type Progress } from './progress.ts'

export const SAVE_KEY = 'finnvek.gullberryCove.save.v2'
export const BACKUP_KEY = `${SAVE_KEY}.backup`
const PENDING_KEY = `${SAVE_KEY}.pending`
/** Read progress from before the rename until the first successful save. */
const PREVIOUS_KEY = 'finnvek.patchworkIsland.save.v2'
/** Where the trial of this game kept its progress. */
const TRIAL_KEY = 'patchwork-island-trial'
const BACKUP_EVERY = 10

type Notice = 'restored' | 'future' | 'volatile'

function read(text: string | null): Progress | 'future' | undefined {
  if (!text) return undefined
  try {
    const data: unknown = JSON.parse(text)
    if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined
    return Number((data as { version?: unknown }).version) > VERSION ? 'future' : clean(data)
  } catch { return undefined }
}

/** Keeps the progress. The newest save wins when the game is open in two windows. */
export class Store {
  readonly progress: Progress
  notice: Notice | undefined
  /** Progress can no longer be written. */
  onVolatile: () => void = () => undefined
  /** Another window saved first. This one no longer writes. */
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
      const text = this.storage.get(SAVE_KEY)
      let found = read(text)
      if (!found) found = this.restore(this.storage.get(BACKUP_KEY))
      if (!found && text === null) {
        const previous = this.storage.get(PREVIOUS_KEY)
        const backup = this.storage.get(`${PREVIOUS_KEY}.backup`)
        this.migrating = previous !== null || backup !== null
        found = this.migrating ? read(previous) ?? this.restore(backup) : read(this.storage.get(TRIAL_KEY))
      }
      if (found === 'future') {
        this.writable = false
        this.notice = 'future'
        return freshProgress()
      }
      return found ?? freshProgress()
    } catch {
      this.writable = false
      this.notice = 'volatile'
      return freshProgress()
    }
  }

  private restore(text: string | null): ReturnType<typeof read> {
    const backup = read(text)
    if (backup && backup !== 'future') this.notice = 'restored'
    return backup
  }

  /** A closing page cannot wait for the lock. Never write the primary save outside it. */
  leavePending(): void {
    if (!this.writable || this.behind()) return
    try {
      if (read(this.storage.get(PENDING_KEY)) !== 'future') this.storage.set(PENDING_KEY, JSON.stringify(this.progress))
    } catch { /* The locked write may still finish. */ }
  }
  /** Called under the save lock at startup. A completed write always wins over a pending one. */
  recoverPending(): void {
    if (!this.writable) return
    try {
      const text = this.storage.get(PENDING_KEY)
      if (!text) return
      const pending = JSON.parse(text) as Partial<Progress> | null
      if (pending?.version !== VERSION) return
      if (pending.revision === this.progress.revision) {
        Object.assign(this.progress, clean(pending))
        this.save()
        if (!this.writable) { this.notice = 'volatile'; return }
      }
      if (this.storage.get(PENDING_KEY) === text) this.storage.set(PENDING_KEY, '')
    } catch { /* Keep the primary save available even if recovery storage is blocked. */ }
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
    this.backup(previous, reset)
    if (reset) for (const key of [PREVIOUS_KEY, `${PREVIOUS_KEY}.backup`, TRIAL_KEY]) {
      try { if (this.storage.get(key) !== null) this.storage.set(key, '') } catch { /* Earlier storage may be unavailable. */ }
    }
  }
  private backup(previous: string | null, reset: boolean): void {
    let backup: string | null = null
    if (reset || this.migrating) backup = this.lastWritten
    else if (this.progress.revision % BACKUP_EVERY === 0 && typeof read(previous) === 'object') backup = previous
    this.migrating = false
    if (!backup) return
    try {
      if (read(this.storage.get(BACKUP_KEY)) !== 'future') this.storage.set(BACKUP_KEY, backup)
    } catch { /* The main save succeeded. */ }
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
      const conflict = this.lastWritten !== null && revision === this.progress.revision
      if (!(conflict || Number(version) > VERSION || (Number.isSafeInteger(revision) && revision! > this.progress.revision))) return false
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
