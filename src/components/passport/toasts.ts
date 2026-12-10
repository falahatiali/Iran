/* The site's small notices («مُهر تازه», «نشان تازه») as a tiny store, so anything can raise them and one component
 * shows them. One at a time: the next waits until the shown one goes, by itself after a few seconds or by its ×. */

export interface Toast { id: number; kind: 'stamp' | 'badge'; title: string; glyph?: string }

export const LIFETIME = 4000
const QUEUE_MAX = 5
let shown: Toast[] = []
let queue: Toast[] = []
let seq = 0
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

function showNext() {
  const next = queue.shift()
  shown = next ? [next] : []
  emit()
  if (next && typeof window !== 'undefined') window.setTimeout(() => toasts.dismiss(next.id), LIFETIME)
}

export const toasts = {
  /** the notice on screen (zero or one) */
  all: () => shown,
  push(t: Omit<Toast, 'id'>) {
    queue = [...queue, { ...t, id: ++seq }].slice(-QUEUE_MAX)
    if (!shown.length) showNext()
  },
  dismiss(id: number) {
    if (shown.some((t) => t.id === id)) showNext()
    else queue = queue.filter((t) => t.id !== id)
  },
  subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn) } },
}
