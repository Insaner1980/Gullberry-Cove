/** CrazyGames Full Launch adapter for HTML5 SDK v3. Only part of the `crazygames-full` build. */
import { browserStore, type ChooseSave, type KeyValueStore, type Platform } from './platform.ts'
import { runRewardRequest, type AdCallbacks } from './reward.ts'
import { SAVE_KEY } from '../save/store.ts'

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
  let requesting = false
  let store: KeyValueStore = browserStore
  const safely = (action: () => void): void => {
    try { action() } catch (error) { console.warn('Platform call failed', error) }
  }

  async function init(choose: ChooseSave): Promise<void> {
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
    }
    await Promise.race([
      start().catch(() => undefined),
      new Promise<void>((resolve) => setTimeout(() => { expired = true; resolve() }, INIT_LIMIT)),
    ])
    const data = sdk?.data
    let online: string | null = null
    try { if (data) online = data.getItem(SAVE_KEY) } catch { await choose(false); return }
    if (!data) { await choose(false); return }
    let importing = online === null
    let local: string | null = null
    try { local = browserStore.get(SAVE_KEY) } catch { importing = false }
    if (online && local && online !== local && await choose(true) === 'local') return
    // Import a pre-portal save only when the portal has no primary save of its own.
    store = {
      get: (key) => data.getItem(key) ?? (importing ? browserStore.get(key) : null),
      set: (key, value) => {
        data.setItem(key, value)
        if (key === SAVE_KEY) importing = false
      },
    }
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
    rewardAvailable: () => !requesting && typeof sdk?.ad?.requestAd === 'function',
    async requestReward(hooks) {
      if (!sdk || requesting) return 'declined'
      requesting = true
      try { return await runRewardRequest((callbacks) => sdk!.ad.requestAd('rewarded', callbacks), hooks) }
      finally { requesting = false }
    },
  }
}
