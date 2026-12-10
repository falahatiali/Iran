/* The site's notices («مُهر تازه», «نشان تازه») as a tiny queue, so the tracker can raise them from anywhere and one
 * component shows them. One notice at a time, at the bottom of the screen, so a notice never covers a page's title:
 * each stays LIFETIME ms from the moment it is shown (not from when it was raised), then the next one comes. */

export interface Toast { id: number; kind: 'stamp' | 'badge'; title: string; glyph?: string }

export const LIFETIME = 4000
/** a burst (an era completed at once) never piles up more than this many waiting notices */
const MAX_WAITING = 4
let queue: Toast[] = []
/** what is on screen: the head of the queue, or nothing */
let shown: Toast[] = []
let seq = 0
let timer: ReturnType<typeof setTimeout> | null = null
const subs = new Set<() => void>()

function show() {
  const head = queue[0]
  shown = head ? [head] : []
  subs.forEach((f) => f())
  if (timer) clearTimeout(timer)
  timer = null
  if (head && typeof window !== 'undefined') timer = setTimeout(() => toasts.dismiss(head.id), LIFETIME)
}

export const toasts = {
  /** the notices on screen: at most one */
  all: () => shown,
  push(t: Omit<Toast, 'id'>) {
    const id = ++seq
    const wasEmpty = queue.length === 0
    queue = [...queue, { ...t, id }]
    if (queue.length > MAX_WAITING + 1) queue = [queue[0], ...queue.slice(-MAX_WAITING)]
    if (wasEmpty) show()
  },
  dismiss(id: number) {
    if (!queue.some((t) => t.id === id)) return
    const wasHead = queue[0]?.id === id
    queue = queue.filter((t) => t.id !== id)
    if (wasHead) show()
  },
  subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn) } },
}
