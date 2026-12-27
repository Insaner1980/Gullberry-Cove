import type { Scene } from '../island/scene.ts'
import { LOOK_TEXT, type Look } from '../content/seasons.ts'
import { paintingOf } from '../island/dye.ts'
import { h } from './dom.ts'
import { wideButton } from './parts.ts'
import { openSheet } from './sheet.ts'

/** Both views are prints. The slider clips only the preview and never the downloaded picture. */
export function openPhoto(scene: Scene, season?: Look): void {
  const title = season ? LOOK_TEXT[season].name : 'My island'
  const note = h('p', { class: 'quiet', role: 'status', text: 'Painting your postcard…' })
  const photo = h('canvas', { role: 'img', 'aria-label': title + ' today' })
  const before = h('canvas', { class: 'original', 'aria-hidden': 'true', hidden: true })
  const view = h('button', { type: 'button', class: 'print', 'aria-label': 'View without controls', hidden: true, onclick: toggle }, photo, before)
  const slider = h('input', { type: 'range', min: 0, max: 100, value: 100, 'aria-label': 'Reveal restored island', oninput: compare })
  const row = h('label', { class: 'compare', hidden: true }, 'Before', slider, 'Now')
  const download = wideButton('Save photo', 'primary', () => {
    const link = h('a', { download: 'Gullberry-Cove-' + (season ?? 'my-island') + '.jpg', href: photo.toDataURL('image/jpeg', 0.94) })
    link.click()
  })
  const full = wideButton('Hide controls', 'plain', toggle)
  const actions = h('div', { class: 'photo-actions', hidden: true }, full, download)
  openSheet({ title, look: 'wide', content: [view, row, note, actions] })
  const sheet = view.closest('dialog')!
  function compare(): void {
    view.style.setProperty('--reveal', slider.value + '%')
    view.classList.toggle('split', slider.value !== '100' && slider.value !== '0')
  }
  function toggle(): void {
    const hidden = sheet.classList.toggle('only-photo')
    view.ariaLabel = hidden ? 'Show controls' : 'View without controls'
    view.focus({ preventScroll: true })
  }
  void scene.postcard(photo, season).then(async () => {
    if (!view.isConnected) return
    view.hidden = actions.hidden = false
    note.textContent = 'Tap the photo for a clear view. Save photo keeps the whole island.'
    const image = await paintingOf('grey')
    try {
      before.width = photo.width
      before.height = photo.height
      before.getContext('2d')!.drawImage(image, 0, 0, photo.width, photo.height)
      before.hidden = row.hidden = false
    } finally { image.close() }
  }).catch(() => { note.textContent = view.hidden ? 'Connect to see this postcard.' : 'Connect to compare your island with the original.' })
}
