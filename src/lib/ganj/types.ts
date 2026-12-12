/* «گنج‌نامه»: what the browser and the server say to each other. Nothing here can give an answer away: puzzles are
 * made and judged on the server (src/server/ganj), and the browser only ever holds the stage it is standing on. */

export type PuzzleView =
  | { kind: 'cipher'; text: string; alphabet: string }
  | { kind: 'lock'; digits: number; clues: { guess: string; exact: number; near: number }[] }
  | { kind: 'scales'; symbols: string[]; grid: string[][]; rows: number[]; cols: (number | null)[] }
  | { kind: 'guards'; guards: string[]; says: { who: number; text: string }[] }
  | { kind: 'skins'; caps: number[]; start: number[]; target: number; pours: number }
  | { kind: 'bridge'; people: { name: string; minutes: number }[] }
  | { kind: 'seal'; clues: string[] }

export type PuzzleKind = PuzzleView['kind']

/** the six tools of the first khan, in the order they are won; the seventh stage gives the seal */
export const GEAR = [
  { id: 'lantern', name: 'فانوس' },
  { id: 'key', name: 'کلید' },
  { id: 'scale', name: 'ترازو' },
  { id: 'compass', name: 'قطب‌نما' },
  { id: 'skin', name: 'مشک' },
  { id: 'rope', name: 'طناب' },
] as const
export const STAGE_COUNT = 7
/** hints («چراغ») a traveller may spend in one khan */
export const HINTS_PER_KHAN = 3

export interface RoadStop { id: number; place: string; title: string; solved: boolean }

export interface GanjState {
  started: boolean
  /** the stage the traveller stands on (1..7); 8 when the khan is finished */
  stage: number
  road: RoadStop[]
  /** the tools already in the pack, each with the digit cut into it */
  gear: { id: string; digit: number }[]
  intro: string
  puzzle: PuzzleView | null
  /** the tale told after the last solved stage */
  tale: string | null
  lockedUntil: number | null
  wrong: number
  hintsLeft: number
  hints: string[]
  /** the stage is switched off by the admin for now */
  closed: boolean
  now: number
}

export interface GanjPublic { travellers: number; sealed: number }

export interface AdminGanjStage {
  id: number; kind: PuzzleKind; place: string; title: string; level: number; closed: boolean
  opened: number; solved: number; wrong: number; hints: number; medianMs: number | null
}
export interface AdminGanjPlayer {
  userId: number; name: string; email: string; stage: number; wrong: number; hints: number
  startedAt: number; lastAt: number; lockedUntil: number | null; flagged: boolean; excluded: boolean; finishedAt: number | null
}
export interface AdminGanjAttempt { at: number; userId: number; name: string; stage: number; ok: boolean; ms: number; fast: boolean }
export interface AdminGanjOverview {
  players: number; active24h: number; finished: number; okToday: number; wrongToday: number; flagged: number
  stages: AdminGanjStage[]
}
