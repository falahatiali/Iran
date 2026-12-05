/* The account's view of the browser's progress: reading positions and favorite figures as flat lists that
 * can be sent to the server and merged back. It owns no storage of its own: reading lives in the shared
 * progress store's 'reading' namespace (written by components/progress/ReadingTracker), favorites in its
 * 'favorites' namespace. See docs/accounts.md, "Reading progress and favorites". */
import type { ReadingItem } from '../accountTypes'
import { progressStore } from './store'
import { EMPTY_READING, readableKind, type ReadingState } from './reading'

export type ProgressEntry = ReadingItem

/** the server calls a page "finished" from here (percent, 0..100) */
export const DONE_AT = 90
const RECENT_MAX = 12

/** content kind and stable key of a page path, or null for pages that are not reading (home, panel, auth…) */
export function readingKey(path: string): { key: string; kind: string } | null {
  const p = path.replace(/\/+$/, '')
  if (!p || p === '/' || !/^\/[a-z0-9][a-z0-9/._-]*$/.test(p)) return null
  const first = p.split('/')[1]
  if (['me', 'account', 'u', 'admin', 'en', 'kings', 'search'].includes(first)) return null
  const kind = first === 'king' ? 'king' : first === 'dynasty' ? 'dynasty' : first === 'event' || first === 'battle' ? 'event'
    : first === 'library' || first === 'shahnameh' ? 'library' : first === 'civilizations' ? 'civilization' : first === 'festivals' ? 'festival' : first === 'place' ? 'place' : 'page'
  return { key: p.slice(1).slice(0, 160), kind }
}

/** the browser's reading state as the flat list the account stores (percent 0..100) */
export function entriesFromState(s: ReadingState): ProgressEntry[] {
  const titles = new Map(s.recent.map((r) => [r.path, r.title]))
  const out: ProgressEntry[] = []
  for (const [path, v] of Object.entries(s.seen)) {
    const id = readingKey(path)
    if (!id) continue
    const percent = Math.round(Math.min(1, Math.max(0, v.pct)) * 100)
    if (percent <= 0) continue
    out.push({ key: id.key, kind: id.kind, path, title: v.title || titles.get(path) || '', percent, updatedAt: v.at, completedAt: percent >= DONE_AT ? v.at : null })
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt)
}

/** fold the account's list into the browser's state: the furthest point wins, «ادامه بده» gains pages read elsewhere */
export function mergeIntoState(s: ReadingState, items: ProgressEntry[]): ReadingState {
  const seen = { ...s.seen }
  for (const e of items) {
    const old = seen[e.path]
    seen[e.path] = { at: Math.max(old?.at ?? 0, e.updatedAt), pct: Math.max(old?.pct ?? 0, e.percent / 100), title: e.title || old?.title }
  }
  const inRecent = new Set(s.recent.map((r) => r.path))
  const extra = items
    .filter((e) => !inRecent.has(e.path) && e.title && readableKind(e.path))
    .map((e) => ({ path: e.path, title: e.title, kind: readableKind(e.path)!, at: e.updatedAt, pct: e.percent / 100 }))
  const recent = [...s.recent.map((r) => ({ ...r, pct: Math.max(r.pct, seen[r.path]?.pct ?? 0) })), ...extra]
    .sort((a, b) => b.at - a.at).slice(0, RECENT_MAX)
  return { v: 1, recent, seen }
}

const onKey = (key: 'reading' | 'favorites', fn: () => void) => progressStore().subscribe((k) => { if (k === key) fn() })

export const readingShelf = {
  all: (): ProgressEntry[] => (typeof window === 'undefined' ? [] : entriesFromState(progressStore().get('reading', EMPTY_READING))),
  get: (key: string): ProgressEntry | null => readingShelf.all().find((e) => e.key === key) ?? null,
  merge(items: ProgressEntry[]) { const st = progressStore(); st.set<ReadingState>('reading', mergeIntoState(st.get('reading', EMPTY_READING), items)) },
  clear() { progressStore().set<ReadingState>('reading', EMPTY_READING) },
  subscribe: (fn: () => void) => onKey('reading', fn),
}

export const favoriteShelf = {
  all: (): string[] => (typeof window === 'undefined' ? [] : progressStore().get<string[]>('favorites', [])),
  has: (slug: string) => favoriteShelf.all().includes(slug),
  set(slug: string, on: boolean) { const cur = favoriteShelf.all().filter((s) => s !== slug); progressStore().set('favorites', on ? [slug, ...cur] : cur) },
  replaceAll(slugs: string[]) { progressStore().set('favorites', [...new Set(slugs)]) },
  subscribe: (fn: () => void) => onKey('favorites', fn),
}
