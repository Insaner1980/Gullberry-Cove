import { artUrl, findUrl } from '../art/assets.ts'
import { ISLES, LOOK_TEXT, looksOf, TREATS, chapterOf } from '../content/seasons.ts'
import type { Scene } from '../island/scene.ts'
import { openPhoto } from './photo.ts'
import type { Progress } from '../save/progress.ts'
import type { Cue } from '../audio/audio.ts'
import { h, picture, plural } from './dom.ts'
import { sprite, wideButton } from './parts.ts'
import { openSheet } from './sheet.ts'

type Isle = (typeof ISLES)[number]
type Voyage = { progress: Progress; save: () => void; changed: () => void; cue: (name: Cue) => void }
const beach = [['message', 'Bottle'], ['chart', 'Map'], ['pearl', 'Pearl']] as const

/** A short, untimed hunt on each island. The entire reward is recorded with its postcard. */
export function visitIsland(isle: Isle, { progress, save, changed, cue }: Voyage): void {
  const claimed = progress.voyages.includes(isle.id)
  const gift = TREATS.find((t) => t.id === isle.gift)!
  const view = h('div', { class: 'islet' }, picture(artUrl(isle.id + '.webp'), 'waters'))
  const status = h('p', { class: 'islet-line', role: 'status' })
  const note = h('p')
  const sheet = openSheet({ title: isle.name, look: 'wide', content: [status, view, note] })
  function showPrize(): void {
    view.querySelectorAll('button').forEach((b) => b.remove())
    status.replaceChildren(sprite(isle.animal, 58), h('span', {}, h('b', { text: isle.family + ' at home' }), h('br'), gift.name), sprite(gift.id, 56))
    note.textContent = isle.note
    const back = wideButton('Done', 'primary', sheet.close)
    note.after(back)
    back.focus({ preventScroll: true })
  }
  if (claimed) { showPrize(); return }
  const clues = [[14, 70], [76, 80], [49, 37], [25, 38], [86, 59], [44, 85]]
  const offset = ISLES.indexOf(isle)
  const targets: HTMLButtonElement[] = []
  let found = 0
  const prompt = (): void => {
    const [id, name] = beach[found]!
    targets[found]!.setAttribute('aria-current', 'step')
    status.replaceChildren(sprite(id, 44), h('b', { text: 'Tap the ' + name.toLowerCase() + ' in the picture' }), h('span', { text: `${found} of 3 found` }))
    note.textContent = `Find all three to bring the ${isle.family.toLowerCase()} home.`
  }
  for (const [i, spot] of clues.entries()) {
    const [x, y] = spot
    const index = (i + offset * 2) % clues.length
    const item = beach[index]
    const [id, name] = item ?? [['hat', 'Hat'], ['barrel', 'Barrel'], ['can', 'Watering can']][index - 3]!
    const button = h('button', { type: 'button', class: 'hidden-find', 'aria-label': name, style: `left:${x}%;top:${y}%`, onclick: () => {
      if (index !== found) { cue('reject'); note.textContent = 'Look for the ' + beach[found]![1].toLowerCase() + ' first.'; return }
      button.remove()
      cue('coin')
      found++
      if (found < beach.length) { prompt(); return }
      progress.voyages.push(isle.id)
      if (!progress.treats.includes(gift.id)) progress.treats.push(gift.id)
      save()
      changed()
      cue('win')
      showPrize()
    } }, item ? sprite(id, 48) : picture(findUrl(id)))
    if (item) targets[index] = button
    view.append(button)
  }
  prompt()
}

const postcardArt: Record<string, string> = {
  winter: 'owl', aurora: 'owl', night: 'ship-bell', autumn: 'squirrel', summer: 'gull', spring: 'window-basket',
}

export function chart(options: Voyage & { scene: Scene }): void {
  const { progress, cue } = options
  cue('page')
  const rows = ISLES.map((isle) => {
    const left = isle.wins + 1 - progress.level
    const status = h('small')
    const draw = (): void => {
      if (progress.voyages.includes(isle.id)) status.textContent = 'Read postcard'
      else if (left > 0) status.textContent = plural(left, 'more win') + ' to sail'
      else status.textContent = 'Bring home the ' + isle.family.toLowerCase()
    }
    draw()
    return h('button', { type: 'button', class: 'route', disabled: left > 0, onclick: () => {
      cue('splash')
      visitIsland(isle, { ...options, changed: () => { options.changed(); draw() } })
    } }, sprite(isle.id, 82), h('span', {}, h('b', { text: isle.name }), status), sprite(isle.animal, 54))
  })
  const seasons = [...new Set(Array.from({ length: Math.min(10, chapterOf(progress.level)) }, (_, i) => looksOf(i).fresh))]
  const album = h('div', { class: 'postcards' })
  for (const look of seasons) {
    const name = LOOK_TEXT[look].name
    const card = wideButton(name, 'plain', () => openPhoto(options.scene, look))
    card.prepend(sprite(postcardArt[look] ?? 'swallow', 42))
    album.append(card)
  }
  openSheet({ title: 'Island map', look: 'note', content: [
    h('p', { text: 'Choose an island. Find three items there to bring an animal home and earn a decoration.' }),
    ...rows,
    wideButton('My island photo', 'primary', () => openPhoto(options.scene)),
    h('h3', { text: 'Season postcards' }),
    seasons.length ? album : h('p', { text: 'Finish the summer island to get your first postcard.' }),
  ] })
}

export function paintCottage({ progress, changed, save, cue }: Voyage): void {
  const { cottage } = progress
  const choose = (title: string, names: string[], current: number, select: (i: number) => void): HTMLElement => {
    const row = h('div', { class: 'paint-box' })
    names.forEach((name, i) => {
      const button = wideButton(name, current === i ? 'primary' : 'plain', () => {
        select(i)
        for (const b of row.querySelectorAll('button')) {
          b.classList.toggle('primary', b === button)
          b.classList.toggle('plain', b !== button)
          b.setAttribute('aria-pressed', String(b === button))
        }
        cue('place')
        save()
        changed()
      })
      button.setAttribute('aria-pressed', String(i === current))
      row.append(button)
    })
    return h('div', {}, h('h3', { text: title }), row)
  }
  openSheet({ title: 'Cottage colours', look: 'note', content: [
    choose('Walls', ['Red', 'Sea blue', 'Honey'], cottage.walls, (n) => { cottage.walls = n }),
    choose('Roof', ['Clay', 'Slate', 'Pine'], cottage.roof, (n) => { cottage.roof = n }),
    choose('Window boxes', ['Plain', 'Roses'], Number(cottage.flowers), (n) => { cottage.flowers = n === 1 }),
  ] })
}
