import type { Directive } from 'vue'

/**
 * v-drag lets a visitor pick something up and put it down somewhere else,
 * like a sticky note on a desk. Use it together with the `phys` utility class,
 * which reads the position from --tx / --ty.
 *
 * A drag never counts as a click, so a note on top of a link won't open it.
 * Does nothing with the keyboard: it is decoration, never the only way to reach anything.
 */
let top = 20

export const drag: Directive<HTMLElement> = {
  mounted(el) {
    let startX = 0
    let startY = 0
    let x = 0
    let y = 0
    let moved = 0
    let active = false

    const apply = () => {
      el.style.setProperty('--tx', `${x}px`)
      el.style.setProperty('--ty', `${y}px`)
    }

    // Swallow the click that follows a real drag.
    const stopClick = (event: Event) => {
      if (moved < 6) return
      event.preventDefault()
      event.stopPropagation()
      moved = 0
    }

    el.addEventListener('pointerdown', (event) => {
      if (event.button > 0) return
      active = true
      moved = 0
      startX = event.clientX - x
      startY = event.clientY - y
      el.setPointerCapture(event.pointerId)
      el.classList.add('is-dragging')
      el.style.zIndex = String(++top)
    })

    el.addEventListener('pointermove', (event) => {
      if (!active) return
      x = event.clientX - startX
      y = event.clientY - startY
      moved = Math.max(moved, Math.abs(x) + Math.abs(y))
      apply()
    })

    const end = () => {
      active = false
      el.classList.remove('is-dragging')
    }
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
    el.addEventListener('click', stopClick, true)
  },
}
