/* «دفتر من» on the account: how this browser's notes and the account's are joined. A note is known by its id (the
 * page and the words); the copy reviewed or changed last wins. A removed note leaves a mark with the time of the
 * removal, so it stays removed on the reader's other browsers, unless it was underlined again after that. */
import { INTERVALS, MAX_LEN, MIN_LEN, noteId, type Note } from './notebook'

export const NOTEBOOK_GONE_KEY = 'iiraan-notebook-gone'
export const NOTEBOOK_EVENT = 'ih:notebook'
export const NOTEBOOK_SYNC = { keep: 300, goneDays: 180, rate: 120 } as const

/** a note, or the mark of a removed one (`gone` = when it was removed) */
export interface SyncNote extends Note { gone: number | null }
export type GoneMap = Record<string, number>

const PATH = /^\/[a-z0-9][a-z0-9/_-]{0,159}$/
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)

/** One note as a browser reports it → a clean one, or null. The id must be the one the page and words give. */
export function cleanNote(raw: unknown, now: number): Note | null {
  const n = (raw && typeof raw === 'object' ? raw : {}) as Partial<Note>
  if (typeof n.path !== 'string' || !PATH.test(n.path) || typeof n.text !== 'string' || typeof n.title !== 'string') return null
  const text = n.text.replace(/\s+/g, ' ').trim()
  if (text.length < MIN_LEN || text.length > MAX_LEN || n.id !== noteId(n.path, text)) return null
  const at = Math.min(num(n.at), now)
  if (!at) return null
  return { id: n.id, path: n.path, title: n.title.replace(/\s+/g, ' ').trim().slice(0, 120), text, at, step: Math.min(Math.max(Math.floor(Number(n.step)) || 0, 0), INTERVALS.length), last: Math.min(Math.max(num(n.last), at), now) }
}

export function cleanGone(raw: unknown, now: number): GoneMap {
  const out: GoneMap = {}
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out
  for (const [id, v] of Object.entries(raw as Record<string, unknown>).slice(0, NOTEBOOK_SYNC.keep * 2)) {
    const at = Math.min(num(v), now)
    if (at && /^[a-z0-9]{1,16}$/.test(id)) out[id] = at
  }
  return out
}

/** which of two copies of one note stands */
function newer(a: SyncNote, b: SyncNote): SyncNote {
  const stamp = (n: SyncNote) => Math.max(n.last, n.gone ?? 0)
  if (a.gone != null && b.gone == null) return b.last > a.gone ? b : a
  if (b.gone != null && a.gone == null) return a.last > b.gone ? a : b
  return stamp(b) > stamp(a) ? b : a
}

/** The account's notes joined with a browser's notes and removal marks. On a tie the account's copy stands. */
export function mergeNotebook(held: readonly SyncNote[], notes: readonly Note[], gone: GoneMap): SyncNote[] {
  const by = new Map<string, SyncNote>(held.map((n) => [n.id, n]))
  for (const n of notes) {
    const mine: SyncNote = { ...n, gone: null }
    const h = by.get(n.id)
    by.set(n.id, h ? newer(h, mine) : mine)
  }
  for (const [id, at] of Object.entries(gone)) {
    const h = by.get(id)
    if (h && h.gone == null && h.last <= at) by.set(id, { ...h, gone: at })
  }
  return [...by.values()]
}

/** the notes a reader sees: not removed, newest first, at most the cap */
export const liveNotes = (all: readonly SyncNote[]): Note[] => all.filter((n) => n.gone == null).sort((a, b) => b.at - a.at).slice(0, NOTEBOOK_SYNC.keep)
  .map(({ id, path, title, text, at, step, last }) => ({ id, path, title, text, at, step, last }))
