import { browserStore, type Platform } from './platform.ts'

/** No site around the game: local storage, no requests, no rewards. Also used for CrazyGames Basic. */
export function createPlatform(): Platform {
  return {
    init: () => Promise.resolve(),
    store: browserStore,
    gameplayStart: () => undefined,
    gameplayStop: () => undefined,
    onMute: (listener) => listener(false),
    rewardAvailable: () => false,
    requestReward: () => Promise.resolve('declined'),
  }
}
