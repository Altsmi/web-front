import { watchEffect, type Ref } from 'vue'

/**
 * While a dialog (case file or print) is open, make everything else in the binder inert,
 * so Tab and screen readers stay inside the dialog. Set straight on the elements, like
 * the `lifted` class, so opening a dialog doesn't re-render the binder.
 * Only elements that weren't already inert are touched, so Vue's own `inert` bindings win.
 * On close, focus goes back to whatever opened the dialog.
 */
export function useInertBehind(root: Ref<HTMLElement | null>, active: () => boolean) {
  let set: HTMLElement[] = []
  let opener: HTMLElement | null = null
  let was = false
  const walk = (el: Element) => {
    for (const c of Array.from(el.children) as HTMLElement[]) {
      if (c.getAttribute('role') === 'dialog') continue
      if (c.querySelector('[role="dialog"]')) walk(c)
      else if (!c.inert) {
        c.inert = true
        set.push(c)
      }
    }
  }
  watchEffect(() => {
    const el = root.value
    const on = active()
    if (on && !was) {
      const a = document.activeElement
      opener = a instanceof HTMLElement && a !== document.body ? a : null
    }
    set.forEach((c) => (c.inert = false))
    set = []
    if (el && on) walk(el)
    if (!on && was && opener?.isConnected) {
      const o = opener
      // After the dialog's own focus handling and the page flip have settled.
      setTimeout(() => o.closest('[inert]') || o.focus({ preventScroll: true }), 50)
    }
    if (!on) opener = null
    was = on
  })
}
