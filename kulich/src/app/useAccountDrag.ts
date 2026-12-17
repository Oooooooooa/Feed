import { useEffect, useRef, type PointerEvent } from 'react'
import type { AccountGroup } from './accounts'

type Drop = { group: AccountGroup; before?: string }
type Drag = {
  pointerId: number
  handle: HTMLButtonElement
  row: HTMLElement
  rect: DOMRect
  x: number
  y: number
  lastX: number
  lastY: number
  suffix: string
  preview?: HTMLElement
  placeholder?: HTMLDivElement
  target?: Drop
  frame?: number
}

export function useAccountDrag(commit: (suffix: string, drop: Drop) => void) {
  const drag = useRef<Drag | null>(null)
  const onCommit = useRef(commit)
  onCommit.current = commit

  useEffect(() => {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

    function update(current: Drag) {
      const { row, rect, preview, placeholder, lastX, lastY } = current
      if (!preview || !placeholder) return

      preview.style.left = `${rect.left + lastX - current.x}px`
      preview.style.top = `${rect.top + lastY - current.y}px`
      const directory = row.closest('.accounts-directory')
      const scroller = directory?.closest('.app-main-scroll')
      const viewport = scroller?.getBoundingClientRect()
      const lists = Array.from(directory?.querySelectorAll<HTMLElement>('.accounts-directory-rows[data-drop-group]') ?? [])
      const list = viewport && lastY >= viewport.top && lastY <= viewport.bottom && lists.find((body) => {
        const bounds = body.closest('section')!.getBoundingClientRect()
        return lastX >= bounds.left && lastX <= bounds.right && lastY >= bounds.top && lastY <= bounds.bottom
      })
      if (!list) {
        current.target = undefined
        return
      }

      const siblings = Array.from(list.querySelectorAll<HTMLElement>('.accounts-directory-row:not([hidden])'))
      const index = Math.max(0, Math.min(siblings.length,
        Math.floor((lastY - list.getBoundingClientRect().top) / (rect.height + 4))))
      const next = siblings[index]
      current.target = { group: list.dataset.dropGroup as AccountGroup, before: next?.dataset.accountId }

      let following = placeholder.nextElementSibling
      while (following?.hasAttribute('hidden')) following = following.nextElementSibling
      if (placeholder.parentElement === list && following === (next ?? null)) return

      const moving = lists.flatMap((body) => Array.from(body.querySelectorAll<HTMLElement>('.accounts-directory-row:not([hidden])')))
      const first = moving.map((item) => item.getBoundingClientRect().top)
      moving.forEach((item) => item.getAnimations().forEach((animation) => animation.cancel()))
      list.insertBefore(placeholder, next ?? null)
      if (reducedMotion.matches) return
      moving.forEach((item, index) => {
        const delta = first[index] - item.getBoundingClientRect().top
        if (Math.abs(delta) > .5) item.animate(
          [{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }],
          { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)' },
        )
      })
    }

    function autoScroll() {
      const current = drag.current
      if (!current?.preview) return
      const scroller = current.row.closest('.app-main-scroll')
      if (!scroller) return
      const { top, bottom } = scroller.getBoundingClientRect()
      const y = current.lastY
      const delta = y < top + 44 ? -Math.min(18, (top + 44 - y) / 4)
        : y > bottom - 90 ? Math.min(18, (y - bottom + 90) / 4) : 0
      if (delta) {
        scroller.scrollBy(0, delta)
        update(current)
      }
      current.frame = requestAnimationFrame(autoScroll)
    }

    function move(event: globalThis.PointerEvent) {
      const current = drag.current
      if (!current || event.pointerId !== current.pointerId) return
      current.lastX = event.clientX
      current.lastY = event.clientY
      if (!current.preview) {
        if (Math.hypot(current.lastX - current.x, current.lastY - current.y) < 5) return
        const { row, rect } = current
        const preview = row.cloneNode(true) as HTMLElement
        preview.classList.add('accounts-directory-drag-preview')
        preview.style.width = `${rect.width}px`
        preview.style.gridTemplateColumns = getComputedStyle(row).gridTemplateColumns
        Array.from(row.children).forEach((child, index) => {
          const style = getComputedStyle(child)
          const copy = preview.children[index] as HTMLElement
          for (const property of ['display', 'grid-column', 'grid-row', 'padding', 'justify-self']) {
            copy.style.setProperty(property, style.getPropertyValue(property))
          }
        })
        preview.inert = true
        preview.setAttribute('aria-hidden', 'true')
        document.body.append(preview)
        const placeholder = document.createElement('div')
        placeholder.className = 'accounts-directory-drop-place'
        placeholder.style.height = `${rect.height}px`
        placeholder.setAttribute('aria-hidden', 'true')
        row.before(placeholder)
        row.hidden = true
        current.preview = preview
        current.placeholder = placeholder
        document.body.classList.add('is-account-reordering')
        current.frame = requestAnimationFrame(autoScroll)
      }
      update(current)
    }

    function finish(cancelled: boolean) {
      const current = drag.current
      if (!current) return
      drag.current = null
      if (current.frame !== undefined) cancelAnimationFrame(current.frame)
      if (current.handle.hasPointerCapture(current.pointerId)) current.handle.releasePointerCapture(current.pointerId)
      const { preview, placeholder, target, row } = current
      if (preview && placeholder && target && !cancelled && !reducedMotion.matches) {
        const from = preview.getBoundingClientRect()
        const to = placeholder.getBoundingClientRect()
        void preview.animate([
          { transform: 'translate(0, 0)' },
          { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px)`, opacity: 0 },
        ], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' })
          .finished.catch(() => {}).finally(() => preview.remove())
      } else {
        preview?.remove()
      }
      placeholder?.remove()
      row.hidden = false
      document.body.classList.remove('is-account-reordering')
      if (target && !cancelled) onCommit.current(current.suffix, target)
    }

    const release = (event: globalThis.PointerEvent) => {
      if (event.pointerId === drag.current?.pointerId) finish(event.type === 'pointercancel')
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') finish(true) }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerup', release)
    document.addEventListener('pointercancel', release)
    document.addEventListener('keydown', escape)
    return () => {
      finish(true)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', release)
      document.removeEventListener('pointercancel', release)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  return function start(event: PointerEvent<HTMLButtonElement>, suffix: string) {
    if (event.button !== 0 || drag.current) return
    const handle = event.currentTarget
    const row = handle.closest<HTMLElement>('.accounts-directory-row')
    if (!row) return
    event.preventDefault()
    handle.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId, handle, row, rect: row.getBoundingClientRect(), suffix,
      x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY,
    }
  }
}
