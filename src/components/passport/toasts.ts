/* The passport's notices («مُهر تازه», «نشان تازه») as a tiny store, so the tracker can raise them from anywhere
 * and one component shows them. A notice goes by itself after a few seconds. */

export interface Toast { id: number; kind: 'stamp' | 'badge'; title: string; glyph?: string }

const LIFETIME = 6000
const MAX = 3
let list: Toast[] = []
let seq = 0
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

export const toasts = {
  all: () => list,
  push(t: Omit<Toast, 'id'>) {
    const id = ++seq
    list = [...list, { ...t, id }].slice(-MAX)
    emit()
    if (typeof window !== 'undefined') window.setTimeout(() => toasts.dismiss(id), LIFETIME)
  },
  dismiss(id: number) {
    if (!list.some((t) => t.id === id)) return
    list = list.filter((t) => t.id !== id)
    emit()
  },
  subscribe(fn: () => void) { subs.add(fn); return () => { subs.delete(fn) } },
}
