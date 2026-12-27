import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPlatform as crazygames } from '../../src/platform/crazygames.ts'
import { createPlatform as standalone } from '../../src/platform/standalone.ts'
import type { AdCallbacks } from '../../src/platform/reward.ts'
import { BACKUP_KEY, SAVE_KEY } from '../../src/save/store.ts'

type Script = { src: string; onload?: () => void; onerror?: () => void }
type Loading = 'loads' | 'blocked' | 'silent'

/** A page with a stand-in for the portal kit. Nothing here reaches the network. */
function page(loading: Loading, kit?: object): { local: Map<string, string> } {
  const local = new Map<string, string>()
  vi.stubGlobal('window', { localStorage: { getItem: (k: string) => local.get(k) ?? null, setItem: (k: string, v: string) => void local.set(k, v) }, ...(kit ? { CrazyGames: { SDK: kit } } : {}) })
  vi.stubGlobal('document', { createElement: () => ({}), head: { append: (s: Script) => { if (loading === 'loads') queueMicrotask(() => s.onload?.()); if (loading === 'blocked') queueMicrotask(() => s.onerror?.()) } } })
  return { local }
}
function kit() {
  const calls: string[] = []
  const cloud = new Map<string, string>()
  let ad: AdCallbacks | undefined
  let settings: ((s: { muteAudio?: boolean }) => void) | undefined
  return {
    calls, cloud,
    ad: () => ad!,
    mute: (muteAudio: boolean) => settings!({ muteAudio }),
    sdk: {
      init: async () => { calls.push('init') },
      game: { settings: { muteAudio: true }, gameplayStart: () => calls.push('start'), gameplayStop: () => calls.push('stop'), addSettingsChangeListener: (l: typeof settings) => { settings = l } },
      data: { getItem: (k: string) => cloud.get(k) ?? null, setItem: (k: string, v: string) => void cloud.set(k, v) },
      ad: { requestAd: (_: string, callbacks: AdCallbacks) => { ad = callbacks } },
    },
  }
}
const unexpectedChoice = (): never => { throw new Error('Unexpected save choice') }
const hooks = () => ({ started: vi.fn(), ended: vi.fn() })

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

describe('standalone', () => {
  it('never offers or grants a reward', async () => {
    page('silent')
    const p = standalone()
    await p.init(unexpectedChoice)
    expect(p.rewardAvailable()).toBe(false)
    expect(await p.requestReward(hooks())).toBe('declined')
  })
})

describe('portal build', () => {
  it('keeps portal saves but hides the reward when the ad module is missing', async () => {
    const k = kit()
    page('loads', { ...k.sdk, ad: undefined })
    const p = crazygames()
    await p.init(unexpectedChoice)
    p.store.set('save', 'value')
    expect(k.cloud.get('save')).toBe('value')
    expect(p.rewardAvailable()).toBe(false)
    expect(await p.requestReward(hooks())).toBe('declined')
  })
  it('obeys a late mute setting without switching save stores', async () => {
    const k = kit()
    const { local } = page('loads', { ...k.sdk, init: () => new Promise((resolve) => setTimeout(resolve, 7000)) })
    const p = crazygames()
    const ready = p.init(async () => 'local')
    await vi.advanceTimersByTimeAsync(6000)
    await ready
    const heard = vi.fn()
    p.onMute(heard)
    await vi.advanceTimersByTimeAsync(1000)
    k.mute(false)
    expect(heard.mock.calls).toEqual([[false], [true], [false]])
    p.store.set('save', 'still local')
    expect(local.get('save')).toBe('still local')
    expect(k.cloud.size).toBe(0)
  })
  it.each(['blocked', 'silent'] as const)('starts and saves locally when the kit is %s', async (loading) => {
    const { local } = page(loading)
    const offline = vi.fn(async () => 'local' as const)
    const p = crazygames()
    const ready = p.init(offline)
    await vi.advanceTimersByTimeAsync(7000)
    await ready
    expect(offline).toHaveBeenCalledWith(false)
    p.gameplayStart()
    p.gameplayStop()
    p.store.set('a', '1')
    expect(local.get('a')).toBe('1')
    expect(p.rewardAvailable()).toBe(false)
    expect(await p.requestReward(hooks())).toBe('declined')
    const heard = vi.fn()
    p.onMute(heard)
    expect(heard).toHaveBeenCalledWith(false)
  })
  it.each(['portal', 'local'] as const)('keeps both saves after reconnecting and uses only the chosen %s island', async (choice) => {
    const k = kit()
    const { local } = page('loads', k.sdk)
    k.cloud.set(SAVE_KEY, 'online')
    local.set(SAVE_KEY, 'offline progress')
    local.set(BACKUP_KEY, 'offline backup')
    const choose = vi.fn(async () => choice)
    const p = crazygames()
    await p.init(choose)
    expect(choose).toHaveBeenCalledWith(true)
    expect(p.store.get(SAVE_KEY)).toBe(choice === 'local' ? 'offline progress' : 'online')
    expect(p.store.get(BACKUP_KEY)).toBe(choice === 'local' ? 'offline backup' : null)
    p.store.set(SAVE_KEY, 'next')
    expect(k.cloud.get(SAVE_KEY)).toBe(choice === 'local' ? 'online' : 'next')
    expect(local.get(SAVE_KEY)).toBe(choice === 'local' ? 'next' : 'offline progress')
  })
  it('reports play once per change, follows the site mute and carries over a local save', async () => {
    const k = kit()
    const { local } = page('loads', k.sdk)
    local.set('save', 'old')
    const p = crazygames()
    await p.init(unexpectedChoice)
    p.gameplayStart(); p.gameplayStart(); p.gameplayStop(); p.gameplayStop()
    expect(k.calls).toEqual(['init', 'start', 'stop'])
    expect(p.store.get('save')).toBe('old')
    p.store.set('save', 'new')
    expect(k.cloud.get('save')).toBe('new')
    expect(p.store.get('save')).toBe('new')
    const heard = vi.fn()
    p.onMute(heard)
    k.mute(false)
    expect(heard.mock.calls).toEqual([[true], [false]])
  })
  it.each([
    ['finished', (a: AdCallbacks) => { a.adStarted(); a.adFinished() }, 'granted', 1],
    ['finished twice', (a: AdCallbacks) => { a.adStarted(); a.adFinished(); a.adFinished(); a.adError('late') }, 'granted', 1],
    ['failed before the start', (a: AdCallbacks) => { a.adError('none'); a.adFinished() }, 'declined', 0],
    ['failed half way', (a: AdCallbacks) => { a.adStarted(); a.adError('closed'); a.adFinished() }, 'declined', 1],
    ['never answered', () => undefined, 'declined', 0],
    ['started and never ended', (a: AdCallbacks) => { a.adStarted() }, 'declined', 1],
  ] as const)('settles once when the ad %s', async (_, act, outcome, pauses) => {
    const k = kit()
    page('loads', k.sdk)
    const p = crazygames()
    await p.init(unexpectedChoice)
    const h = hooks()
    const answer = p.requestReward(h)
    act(k.ad())
    await vi.advanceTimersByTimeAsync(200_000)
    expect(await answer).toBe(outcome)
    expect(h.started).toHaveBeenCalledTimes(pauses)
    expect(h.ended).toHaveBeenCalledTimes(pauses)
  })
})
