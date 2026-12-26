import type { Sound } from '../audio/audio.ts'
import type { Settings } from '../save/progress.ts'
import { canBuzz, setBuzz } from './buzz.ts'
import { h } from './dom.ts'
import { ask, choiceButton, openSheet, type Sheet } from './sheet.ts'

export function applySettings(settings: Settings): void {
  const root = document.documentElement.classList
  root.toggle('reduce-motion', settings.reduceMotion === 'on')
  root.toggle('motion-on', settings.reduceMotion === 'off')
  root.toggle('high-contrast', settings.highContrast)
  root.toggle('large-text', settings.largeText)
  setBuzz(settings.vibration)
}

const RULES = [
  'Tap a find that nothing lies on. It moves to the shelf.',
  'Three of the same leave the shelf together.',
  'The shelf has seven places. When it is full, the level is lost.',
  'Three presents give you a helper: undo, magnet or shuffle.',
  'Every win brings a part of the island into the next season.',
  'Islanders ask for finds. Make sets of them, win the level, and they come home.',
  'On the island everything answers a tap, and things from the shop can be moved.',
]
function openHelp(): void {
  openSheet({ title: 'How to play', look: 'note', content: [
    h('ol', { class: 'rules' }, ...RULES.map((text) => h('li', { text }))),
    h('p', { class: 'quiet', text: 'Keyboard: Tab to move, Enter to choose. Arrow keys move a thing on the island.' }),
  ] })
}

type Options = { settings: Settings; sound: Sound; changed: () => void; startOver: () => void }

export function openSettings({ settings, sound, changed, startOver }: Options): void {
  const change = (): void => {
    applySettings(settings)
    sound.apply()
    changed()
  }
  const row = (name: string, control: HTMLElement): HTMLElement => h('label', { class: 'setting' }, h('span', { text: name }), control)
  const slider = (name: string, key: 'effects' | 'ambience' | 'music'): HTMLElement => {
    const input = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(settings[key] * 100) })
    input.addEventListener('change', () => { settings[key] = Number(input.value) / 100; change(); if (key === 'effects') sound.cue('place') })
    return row(name, input)
  }
  const toggle = (name: string, key: 'highContrast' | 'largeText' | 'vibration'): HTMLElement => onOff(name, settings[key], (on) => { settings[key] = on })
  const onOff = (name: string, value: boolean, set: (on: boolean) => void): HTMLElement => {
    const input = h('input', { type: 'checkbox', role: 'switch', checked: value })
    input.addEventListener('change', () => { set(input.checked); change() })
    return row(name, input)
  }
  const motion = h('select', {}, ...([['auto', 'As on this device'], ['on', 'Less motion'], ['off', 'Full motion']] as const).map(([value, text]) => h('option', { value, text, selected: settings.reduceMotion === value })))
  motion.addEventListener('change', () => { settings.reduceMotion = motion.value as Settings['reduceMotion']; change() })
  const sheet: Sheet = openSheet({
    title: 'Settings', look: 'note',
    content: [h('div', { class: 'settings' },
      onOff('Sound', !settings.muted, (on) => { settings.muted = !on }), slider('Effects', 'effects'), slider('Shore', 'ambience'), slider('Music', 'music'), canBuzz() ? toggle('Vibration', 'vibration') : null,
      row('Animation', motion),
      toggle('High contrast', 'highContrast'), toggle('Larger text', 'largeText'))],
    actions: [
      choiceButton({ label: 'How to play', run: openHelp }, () => sheet),
      choiceButton({ label: 'Start over', look: 'danger', run: () => ask('Start over from the first level?', 'This erases the whole island in this browser. It cannot be undone.', [
        { label: 'Keep my island', look: 'primary', run: () => undefined }, { label: 'Erase and start over', look: 'danger', run: startOver }]) }, () => sheet),
    ],
  })
}
