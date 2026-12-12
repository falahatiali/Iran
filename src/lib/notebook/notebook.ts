/** «دفتر من»: the sentences a reader underlined, and a gentle review of them. Kept in this browser only. */

export const NOTEBOOK_KEY = 'iiraan-notebook'
export const MIN_LEN = 15
export const MAX_LEN = 300
const MAX_ITEMS = 300
/** days after the underlining, and after each correct review, at which a note comes due */
export const INTERVALS = [1, 7, 30] as const
const DAY = 86_400_000

export interface Note { id: string; path: string; title: string; text: string; at: number; step: number; last: number }
export interface NotebookState { v: 1; notes: Note[] }

const clean = (s: string) => s.replace(/\s+/g, ' ').trim()

/** a short stable id from the page and the words, so underlining the same words twice keeps one note */
export function noteId(path: string, text: string): string {
  let h = 5381
  for (const c of `${path}\n${text}`) h = ((h * 33) ^ c.codePointAt(0)!) >>> 0
  return h.toString(36)
}

export function parseNotebook(raw: string | null): NotebookState {
  const empty: NotebookState = { v: 1, notes: [] }
  if (!raw) return empty
  try {
    const j = JSON.parse(raw) as { v?: unknown; notes?: Partial<Note>[] }
    if (j.v !== 1 || !Array.isArray(j.notes)) return empty
    const notes = j.notes.flatMap((n): Note[] => {
      if (typeof n.id !== 'string' || typeof n.path !== 'string' || !n.path.startsWith('/') || typeof n.title !== 'string' || typeof n.text !== 'string'
        || typeof n.at !== 'number' || n.text.length < MIN_LEN || n.text.length > MAX_LEN) return []
      return [{ id: n.id, path: n.path, title: n.title.slice(0, 120), text: n.text, at: n.at, step: Math.min(Math.max(Number(n.step) || 0, 0), INTERVALS.length), last: Number(n.last) || n.at }]
    })
    return { v: 1, notes: notes.slice(0, MAX_ITEMS) }
  } catch { return empty }
}

export function addNote(state: NotebookState, path: string, title: string, rawText: string, now: number): NotebookState {
  const text = clean(rawText)
  if (text.length < MIN_LEN || text.length > MAX_LEN || !path.startsWith('/')) return state
  const id = noteId(path, text)
  if (state.notes.some((n) => n.id === id)) return state
  return { v: 1, notes: [{ id, path, title, text, at: now, step: 0, last: now }, ...state.notes].slice(0, MAX_ITEMS) }
}

export const removeNote = (state: NotebookState, id: string): NotebookState => ({ v: 1, notes: state.notes.filter((n) => n.id !== id) })

/** when a note next comes due; after the last interval it stays due once a month */
export function dueAt(n: Note): number {
  const days = n.step < INTERVALS.length ? INTERVALS[n.step] : 30
  return n.last + days * DAY
}
export const isDue = (n: Note, now: number): boolean => now >= dueAt(n)

/** a right answer moves the note one step on; a wrong one starts it again */
export function review(state: NotebookState, id: string, remembered: boolean, now: number): NotebookState {
  return { v: 1, notes: state.notes.map((n) => (n.id === id ? { ...n, step: remembered ? Math.min(n.step + 1, INTERVALS.length) : 0, last: now } : n)) }
}

const WORD = /[\p{L}\p{N}‌]+/gu
/** the sentence with its longest word (at least four letters) hidden, and that word; the same note always hides the same word */
export function cloze(text: string): { shown: string; answer: string } | null {
  const words = [...text.matchAll(WORD)].filter((m) => m[0].length >= 4)
  if (words.length === 0) return null
  const best = words.reduce((a, b) => (b[0].length > a[0].length ? b : a))
  const at = best.index ?? 0
  return { shown: `${text.slice(0, at)}_____${text.slice(at + best[0].length)}`, answer: best[0] }
}
