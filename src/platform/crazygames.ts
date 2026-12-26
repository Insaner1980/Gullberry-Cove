/** CrazyGames Full Launch adapter for HTML5 SDK v3. Only part of the `crazygames-full` build. */
import { browserStore, type KeyValueStore, type Platform } from './platform.ts'
import { runRewardRequest, type AdCallbacks } from './reward.ts'

const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
const INIT_LIMIT = 6000

type GameSettings = { muteAudio?: boolean }
type Sdk = {
  init(): Promise<void>
  game: {
    settings: GameSettings
    gameplayStart(): void
    gameplayStop(): void
    addSettingsChangeListener(listener: (settings: GameSettings) => void): void
  }
  data: { getItem(key: string): string | null; setItem(key: string, value: string): void }
  ad: { requestAd(kind: 'rewarded', callbacks: AdCallbacks): void }
}

const loadScript = (): Promise<void> => new Promise((resolve, reject) => {
  const script = document.createElement('script')
  script.src = SDK_URL
  script.onload = () => resolve()
  script.onerror = () => reject(new Error('SDK blocked'))
  document.head.append(script)
})

export function createPlatform(): Platform {
  let sdk: Sdk | undefined
  let game: Sdk['game'] | undefined
  const muteListeners: Array<(muted: boolean) => void> = []
  let playing = false
  let store: KeyValueStore = browserStore
  const safely = (action: () => void): void => {
    try { action() } catch (error) { console.warn('Platform call failed', error) }
  }

  async function init(): Promise<void> {
    let expired = false
    const start = async (): Promise<void> => {
      await loadScript()
      const found = (window as { CrazyGames?: { SDK: Sdk } }).CrazyGames?.SDK
      if (!found) return
      await found.init()
      game = found.game
      const notify = (settings: GameSettings): void => { for (const listener of muteListeners) listener(settings.muteAudio === true) }
      safely(() => notify(found.game.settings))
      safely(() => found.game.addSettingsChangeListener(notify))
      // A late answer must not swap the save store under a running game.
      if (expired) return
      sdk = found
      try {
        found.data.getItem('gullberry-cove-probe')
        store = {
          // A save made before the data module was enabled is carried over by reading both places.
          get: (key) => found.data.getItem(key) ?? browserStore.get(key),
          set: (key, value) => found.data.setItem(key, value),
        }
      } catch { store = browserStore }
    }
    await Promise.race([
      start().catch(() => undefined),
      new Promise<void>((resolve) => setTimeout(() => { expired = true; resolve() }, INIT_LIMIT)),
    ])
  }

  return {
    init,
    store: { get: (key) => store.get(key), set: (key, value) => store.set(key, value) },
    gameplayStart: () => { if (sdk && !playing) { playing = true; safely(() => sdk!.game.gameplayStart()) } },
    gameplayStop: () => { if (sdk && playing) { playing = false; safely(() => sdk!.game.gameplayStop()) } },
    onMute: (listener) => {
      muteListeners.push(listener)
      listener(game?.settings.muteAudio === true)
    },
    rewardAvailable: () => sdk !== undefined,
    requestReward: (hooks) => (sdk ? runRewardRequest((callbacks) => sdk!.ad.requestAd('rewarded', callbacks), hooks) : Promise.resolve('declined')),
  }
}
