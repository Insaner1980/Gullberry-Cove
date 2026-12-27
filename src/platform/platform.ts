/** Everything the game may ask of the site that hosts it. */
export type KeyValueStore = {
  get(key: string): string | null
  /** Throws when the value cannot be stored. */
  set(key: string, value: string): void
}

export type RewardOutcome = 'granted' | 'declined'

export type ChooseSave = (connected: boolean) => Promise<'local' | 'portal'>

export type Platform = {
  init(choose: ChooseSave): Promise<void>
  store: KeyValueStore
  /** The player can play a level. Repeated calls are ignored. */
  gameplayStart(): void
  gameplayStop(): void
  /** Site-wide mute. Calls back at once and on every change. */
  onMute(listener: (muted: boolean) => void): void
  /** True only in builds and sessions where an optional reward can really be offered. */
  rewardAvailable(): boolean
  /** Resolves once, whatever the site does. Only `granted` pays. */
  requestReward(hooks: { started(): void; ended(): void }): Promise<RewardOutcome>
}

/** Local storage that reports failure instead of hiding it. */
export const browserStore: KeyValueStore = {
  get: (key) => window.localStorage.getItem(key),
  set: (key, value) => window.localStorage.setItem(key, value),
}
