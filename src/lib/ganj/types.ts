/* «گنج‌نامه»: what the browser and the server say to each other. Nothing here can give an answer away: puzzles are
 * made and judged on the server (src/server/ganj), and the browser only ever holds the stage it is standing on. */

export type PuzzleView =
  | { kind: 'cipher'; text: string; alphabet: string }
  | { kind: 'lock'; digits: number; range: [number, number]; clues: { guess: string; exact: number; near: number }[] }
  | { kind: 'scales'; symbols: string[]; grid: string[][]; rows: number[]; cols: (number | null)[] }
  | { kind: 'guards'; guards: string[]; says: { who: number; text: string }[] }
  | { kind: 'skins'; caps: number[]; start: number[]; target: number; pours: number }
  | { kind: 'bridge'; people: { name: string; minutes: number }[] }
  | { kind: 'seal'; clues: string[]; items: { id: string; name: string; digit: number }[]; word: string }
  | { kind: 'paths'; grid: (number | null)[][] }
  | { kind: 'ages'; names: string[]; clues: string[] }
  | { kind: 'cycles'; unit: string; clues: string[] }
  | { kind: 'tiles'; rows: number[][]; cols: number[][] }
  | { kind: 'zebra'; people: string[]; cats: { name: string; items: string[] }[]; clues: string[] }

export type PuzzleKind = PuzzleView['kind']

/** the six tools of the pack, in the order they are won in the first khan. In each later khan the same six are
 * used again, one a stop, and each gets that khan's digit cut into it; the seventh stop of a khan gives its seal. */
export const GEAR = [
  { id: 'lantern', name: 'فانوس' },
  { id: 'key', name: 'کلید' },
  { id: 'scale', name: 'ترازو' },
  { id: 'compass', name: 'قطب‌نما' },
  { id: 'skin', name: 'مشک' },
  { id: 'rope', name: 'طناب' },
] as const
/** the seven khans, from the traveller's door to the treasure */
export const KHANS = [
  { id: 1, name: 'دامنه', line: 'از درِ خانه تا پای الوند' },
  { id: 2, name: 'درّه', line: 'رود، آسیاب و نشانه‌های راه‌بلد' },
  { id: 3, name: 'گردنه', line: 'راهدار، دیده‌بانان و چشمهٔ یخ' },
  { id: 4, name: 'برف‌گیر', line: 'پناهگاه، یخ‌پل و یال برفی' },
  { id: 5, name: 'دهانهٔ غار', line: 'دالان تاریک و نگارهٔ پنهان' },
  { id: 6, name: 'تالار سنگی', line: 'ستون‌ها، پلکان و درِ برنجی' },
  { id: 7, name: 'گنج‌خانه', line: 'شش مُهر، یک در' },
] as const
/** stops in one khan */
export const STOPS = 7
/** stops on the whole road */
export const STAGE_COUNT = KHANS.length * STOPS
export const khanOf = (stage: number) => Math.min(KHANS.length, Math.max(1, Math.ceil(stage / STOPS)))
/** hints («چراغ») a traveller may spend in one khan */
export const HINTS_PER_KHAN = 3

export interface RoadStop { id: number; place: string; title: string; solved: boolean }
export interface GanjPrize { kind: 'tool' | 'seal' | 'treasure'; id: string; name: string }

export interface GanjState {
  started: boolean
  /** the stop the traveller stands on, counted over the whole road (1..49); 50 when the treasure is found */
  stage: number
  /** the khan the traveller is in (1..7) and the stop inside it (1..7) */
  khan: number
  pos: number
  finished: boolean
  /** the stops of this khan reached so far; `id` is the stop's number inside the khan */
  road: RoadStop[]
  /** the tools used so far in this khan, each with the digit this khan cut into it */
  gear: { id: string; digit: number }[]
  /** the seals of the khans left behind */
  seals: { khan: number; name: string; digit: number }[]
  intro: string
  puzzle: PuzzleView | null
  /** the tale told after the last solved stop, and what it put in the pack */
  tale: string | null
  prize: GanjPrize | null
  lockedUntil: number | null
  wrong: number
  hintsLeft: number
  hints: string[]
  /** the stop is switched off by the admin for now */
  closed: boolean
  now: number
}

/** `sealed`: travellers who have left the first khan behind; `found`: those who reached the treasure */
export interface GanjPublic { travellers: number; sealed: number; found: number }

export interface AdminGanjStage {
  id: number; khan: number; kind: PuzzleKind; place: string; title: string; level: number; closed: boolean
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
