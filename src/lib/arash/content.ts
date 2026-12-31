/* The ruleset of «آرش کمانگیر»: stages, enemies, arrows, upgrades and titles. Pure data, shared by the browser and the
 * server. A run stores the RULESET it was played under; changing any number that the simulation reads means a new
 * RULESET, so an old replay is never judged by new rules. Names of enemies and of the boss are the game's own. */

export const RULESET = 1
/** the simulation's own version (src/lib/arash/sim.ts); raise it when the code, not the data, changes a result */
export const ENGINE = 1

export const KIND_KEYS = ['spear', 'runner', 'thrower', 'archer', 'torch', 'shield', 'brute', 'drummer', 'chief'] as const
export type KindKey = (typeof KIND_KEYS)[number]

export interface KindDef {
  name: string
  hp: number
  /** drawing scale */
  s: number
  /** walking speed, px per second */
  sp: number
  /** damage to what is defended per blow; to Arash it is 6 + dmg */
  dmg: number
  pts: number
  /** colour laid over the one painted soldier sheet until each kind has its own */
  tint?: string
  /** shows a health bar; blows count as heavy */
  bar?: boolean
}

export const KINDS: Record<KindKey, KindDef> = {
  spear: { name: 'نیزه‌دار', hp: 2, s: 1.05, sp: 88, dmg: 4, pts: 100 },
  runner: { name: 'تیزپا', hp: 1, s: 0.86, sp: 175, dmg: 3, pts: 120, tint: '#9fd0ff' },
  thrower: { name: 'زوبین‌انداز', hp: 2, s: 1.05, sp: 80, dmg: 4, pts: 150, tint: '#d8ffb0' },
  archer: { name: 'کماندار تورانی', hp: 2, s: 1, sp: 85, dmg: 3, pts: 170, tint: '#e6c8ff' },
  torch: { name: 'مشعل‌دار', hp: 2, s: 1, sp: 105, dmg: 0, pts: 200, tint: '#ffb070' },
  shield: { name: 'سپردار', hp: 3, s: 1.12, sp: 60, dmg: 5, pts: 220, tint: '#c9c9d6' },
  brute: { name: 'گرزدار', hp: 7, s: 1.5, sp: 48, dmg: 10, pts: 400, tint: '#8f7fa8', bar: true },
  drummer: { name: 'طبل‌زن', hp: 2, s: 1, sp: 70, dmg: 0, pts: 300, tint: '#ffe08a' },
  chief: { name: 'سردار', hp: 16, s: 1.85, sp: 40, dmg: 16, pts: 1500, tint: '#ffd76a', bar: true },
}

/** arrow types, by the number a replay carries */
export const ARROW = { plain: 0, fire: 1, heavy: 2, soul: 3 } as const
export type ArrowType = (typeof ARROW)[keyof typeof ARROW]
export const ARROW_NAMES = ['تیر ساده', 'تیر آتشین', 'تیر سنگین', 'تیرِ جان'] as const
/** a soul arrow costs this much of Arash's life */
export const SOUL_COST = 20

export const TRACKS = ['bow', 'string', 'quiver'] as const
export type Track = (typeof TRACKS)[number]
export const TRACK_INFO: Record<Track, { name: string; text: string }> = {
  bow: { name: 'کمان', text: 'تیر تندتر و دورتر می‌رود؛ در پلهٔ سه و پنج زخم بیشتری می‌زند.' },
  string: { name: 'زه', text: 'کمان زودتر کشیده می‌شود و پنجرهٔ «تیرِ راست» بازتر است.' },
  quiver: { name: 'ترکش', text: 'در هر مرحله یک تیر آتشین و یک تیر سنگین بیشتر داری.' },
}
export const MAX_LEVEL = 5
/** feathers for the next level, by the level you are on: 15 for a whole track, 45 for all three */
export const LEVEL_COST = [1, 2, 3, 4, 5] as const
export type Levels = Record<Track, number>
export const NO_LEVELS: Levels = { bow: 0, string: 0, quiver: 0 }

export interface Loadout {
  /** arrow speed multiplier */
  speed: number
  /** extra damage of every arrow */
  dmg: number
  /** ticks to full draw */
  drawTicks: number
  /** ticks, after a short settle at full draw, in which a release is a «تیرِ راست» */
  trueTicks: number
  /** ticks between two arrows */
  coolTicks: number
  /** special arrows added to the stage's own */
  extra: number
}
const lv = (n: number) => Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(n)) || 0))
export function loadoutOf(levels: Levels): Loadout {
  const b = lv(levels.bow), s = lv(levels.string), q = lv(levels.quiver)
  return { speed: 1 + 0.06 * b, dmg: (b >= 3 ? 1 : 0) + (b >= 5 ? 1 : 0), drawTicks: 30 - 3 * s, trueTicks: 14 + 3 * s, coolTicks: 19 - 2 * s, extra: q }
}

export const TITLES: readonly { at: number; name: string }[] = [
  { at: 0, name: 'نوکمان' }, { at: 4, name: 'تیرانداز' }, { at: 9, name: 'کمان‌دار' }, { at: 15, name: 'پهلوان' }, { at: 24, name: 'کمانگیر' },
]
export const titleOf = (feathers: number): string => [...TITLES].reverse().find((t) => feathers >= t.at)!.name

/** the third feather of a siege stage */
export const CHALLENGES = {
  plain_only: 'بدون تیر ویژه ببر',
  life70: 'با دست‌کم ۷۰ جان ببر',
  acc60: 'دست‌کم ۶۰٪ تیرهایت به هدف بخورد',
  on_wall: 'از بارو پایین نیا',
  true5: 'پنج «تیرِ راست» بزن',
} as const
export type ChallengeKey = keyof typeof CHALLENGES

export interface WaveDef { title: string; say?: string; q: Partial<Record<KindKey, number>>; gap: number }

interface StageBase {
  key: string
  no: number
  act: 1 | 2 | 3
  name: string
  /** what Arash defends here */
  guard: string
  story: string
  how: string
  /** the feather for the new thing of the stage, in the designer's words */
  fresh: string
}
export interface SiegeStage extends StageBase {
  mode: 'siege'
  /** the painted backdrop, and the light laid over it until the stage has a painting of its own */
  backdrop: 'wall'
  light: 'sunset' | 'dusk' | 'noon' | 'storm'
  /** steady side wind on arrows, px/s² (positive carries them toward the enemy) */
  wind: number
  rain: boolean
  waves: WaveDef[]
  /** people sheltering behind what is defended */
  people: number
  quiver: { fire: number; heavy: number }
  challenge: ChallengeKey
  /** a run longer than this is lost */
  maxTicks: number
}
export interface FlightStage extends StageBase { mode: 'flight'; maxTicks: number }
export interface SoonStage extends StageBase { mode: 'soon' }
export type StageDef = SiegeStage | FlightStage | SoonStage

/** where the border river lies on the flight's ground, and the range of the second feather (px; 80 px is a farsang) */
export const FLIGHT = { river: 15000, far: 9000, pxPerFarsang: 80 } as const

const soon = (no: number, act: 1 | 2 | 3, key: string, name: string, guard: string, fresh: string): SoonStage => ({ mode: 'soon', key, no, act, name, guard, fresh, story: '', how: '' })

export const STAGES: readonly StageDef[] = [
  {
    mode: 'siege', key: 'amol', no: 1, act: 1, name: 'دیوارِ آمل', guard: 'دروازهٔ شهر', fresh: 'کشیدن کمان، زاویه و باد',
    story: 'دروازه هنوز باز است و مردمِ دشت به درون می‌آیند. آرش بر باروست؛ تا دروازه بسته شود هیچ‌کس نباید به دیوار برسد.',
    how: 'روی صحنه بکش و رها کن تا تیر برود. کمان را تا ته بکش و کمی بعد رها کن تا «تیرِ راست» بزنی. با A و D جابه‌جا شو.',
    backdrop: 'wall', light: 'sunset', wind: 0, rain: false, people: 12, quiver: { fire: 0, heavy: 1 }, challenge: 'on_wall', maxTicks: 60 * 60 * 7,
    waves: [
      { title: 'موج نخست: پیش‌قراولان', q: { spear: 6 }, gap: 2.1 },
      { title: 'موج دوم: تیزپایان', q: { spear: 5, runner: 4 }, gap: 1.7, say: 'تیزپایان زود به دیوار می‌رسند. اگر رسیدند، پایین بپر و با شمشیر (F) راهشان را ببند.' },
      { title: 'موج سوم: زوبین‌اندازها', q: { spear: 6, runner: 4, thrower: 3 }, gap: 1.5, say: 'زوبین از دور می‌آید: سپر بگیر (S) یا جابه‌جا شو.' },
    ],
  },
  {
    mode: 'siege', key: 'kharman', no: 2, act: 1, name: 'خرمن', guard: 'انبار گندم مردم', fresh: 'مشعل‌دار و تیر آتشین',
    story: 'غروب است و گندمِ یک سال در انبار. مشعل‌ها از دور پیدا می‌شوند؛ اگر به انبار برسند، زمستان بی‌نان می‌ماند.',
    how: 'مشعل‌دار را پیش از رسیدن بزن؛ کنار یارانش که بیفتد، آتشش آن‌ها را هم می‌گیرد. تیر آتشین (کلید ۱) گروه را یک‌جا می‌زند.',
    backdrop: 'wall', light: 'dusk', wind: 26, rain: false, people: 16, quiver: { fire: 3, heavy: 1 }, challenge: 'acc60', maxTicks: 60 * 60 * 8,
    waves: [
      { title: 'موج نخست: مشعل‌ها روشن شد', q: { spear: 6, torch: 2 }, gap: 1.9 },
      { title: 'موج دوم: آتش در صف', q: { spear: 5, runner: 4, torch: 4 }, gap: 1.6, say: 'مشعل‌دار را وقتی میان صف است بزن.' },
      { title: 'موج سوم: کمانداران توران', q: { spear: 5, torch: 3, archer: 3, thrower: 2 }, gap: 1.45, say: 'کماندار از دور می‌زند: زودتر از او بزن، یا سپر بگیر.' },
      { title: 'موج چهارم: گرزدار', q: { spear: 6, runner: 4, torch: 4, archer: 3, brute: 1 }, gap: 1.3, say: 'گرزدار تیر را تاب می‌آورد. تیر سنگین (کلید ۲) یا ضربهٔ سوم شمشیر کارش را می‌سازد.' },
    ],
  },
  {
    mode: 'siege', key: 'pol', no: 3, act: 1, name: 'پلِ رود', guard: 'پل چوبی، راه آذوقه', fresh: 'سپردار و طبل‌زن',
    story: 'آذوقهٔ شهر از این پل می‌آید. سپرداران پیشاپیش می‌آیند و طبل‌زنی از پشت صف، گام سپاه را تند می‌کند.',
    how: 'تیر ساده سپر را می‌شکند و تیر دوم کار را تمام می‌کند؛ تیر سنگین از سپر می‌گذرد. طبل‌زن را که بزنی سپاه کند می‌شود.',
    backdrop: 'wall', light: 'noon', wind: -34, rain: false, people: 14, quiver: { fire: 2, heavy: 3 }, challenge: 'true5', maxTicks: 60 * 60 * 8,
    waves: [
      { title: 'موج نخست: سپرداران', q: { spear: 5, shield: 3 }, gap: 1.9 },
      { title: 'موج دوم: طبلِ توران', q: { spear: 6, shield: 3, runner: 4, drummer: 1 }, gap: 1.6, say: 'طبل‌زن دور و پشت صف است: تیرِ بلند و قوسی می‌خواهد.' },
      { title: 'موج سوم: تیر و سپر', q: { shield: 4, archer: 4, thrower: 3, spear: 4, drummer: 1 }, gap: 1.4 },
      { title: 'موج چهارم: گرزداران', q: { shield: 4, runner: 5, archer: 3, brute: 2, torch: 2, drummer: 1 }, gap: 1.25 },
    ],
  },
  {
    mode: 'siege', key: 'dezhkub', no: 4, act: 1, name: 'دژکوبِ بزرگ', guard: 'دیوار شهر', fresh: 'سردار و گروهش',
    story: 'سردارِ دژکوب‌ها خودش آمده است، با گرزداران و طبل و آتش. دیوار اگر امشب بماند، محاصره می‌شکند.',
    how: 'پنج موج. سردار در موج پایانی می‌آید و تا او نیفتد کار تمام نیست. جانت را بیهوده در تیرِ جان (کلید ۳) خرج نکن؛ در تیرِ مرز لازمش داری.',
    backdrop: 'wall', light: 'storm', wind: 18, rain: false, people: 18, quiver: { fire: 3, heavy: 3 }, challenge: 'life70', maxTicks: 60 * 60 * 10,
    waves: [
      { title: 'موج نخست: پیش‌قراولان', q: { spear: 7, runner: 3, thrower: 2 }, gap: 1.7 },
      { title: 'موج دوم: آتش و سپر', q: { spear: 5, shield: 3, torch: 4, archer: 2 }, gap: 1.5 },
      { title: 'موج سوم: طبل و گرز', q: { spear: 6, runner: 5, brute: 2, drummer: 1, thrower: 3 }, gap: 1.35 },
      { title: 'موج چهارم: همه با هم', q: { shield: 4, runner: 5, torch: 4, archer: 4, brute: 2, drummer: 1 }, gap: 1.2 },
      { title: 'موج پایانی: سردارِ دژکوب', q: { chief: 1, brute: 2, spear: 8, runner: 5, torch: 4, archer: 3, drummer: 1 }, gap: 1.05, say: 'سردار آمد. تا او نیفتد دیوار آسوده نیست.' },
    ],
  },
  soon(5, 2, 'shab', 'شبِ بی‌ماه', 'چاه و قنات', 'تاریکی؛ فقط مشعل‌ها دیده می‌شوند'),
  soon(6, 2, 'savaran', 'سوارانِ دشت', 'کاروان آوارگان', 'هدف‌های تند و تیر سوت‌زن'),
  soon(7, 2, 'baran', 'باران', 'باغ‌ها و خانه‌های دامنه', 'آتش بی‌اثر و زمینِ گل'),
  soon(8, 2, 'siahchador', 'کماندارِ سیاه‌چادر', 'جانِ خودت', 'نبرد دو کماندار در دو سوی دره'),
  soon(9, 3, 'peyman', 'پیمان', 'هیچ‌کس نمی‌جنگد', 'ساختن کمان و آخرین ارتقا'),
  soon(10, 3, 'rah', 'راهِ دماوند', 'خودت را به بالا برسان', 'بالا رفتن، جایگاه به جایگاه'),
  soon(11, 3, 'afrasiab', 'شبِ افراسیاب', 'آخرین تکهٔ جان', 'برف و باد'),
  {
    mode: 'flight', key: 'marz', no: 12, act: 3, name: 'تیرِ مرز', guard: 'مرز ایران', fresh: 'بازیکن خودِ تیر می‌شود', maxTicks: 60 * 100,
    story: 'سپیده‌دم بر چکاد. مرز آن‌جاست که این تیر فرود آید. هرچه در راه از جانت نگه داشته‌ای و هر که را نجات داده‌ای، حالا با توست.',
    how: 'یک تیر داری. بکش، میان دو تپشِ دل رها کن. در پرواز، Space را نگه دار تا تیر بر باد بنشیند و با «دَم» (کلید E یا دکمه) از نفسِ مردم کمک بگیر.',
  },
]

export const STAGE_BY_KEY: Readonly<Record<string, StageDef>> = Object.fromEntries(STAGES.map((s) => [s.key, s]))
export const PLAYABLE: readonly (SiegeStage | FlightStage)[] = STAGES.filter((s): s is SiegeStage | FlightStage => s.mode !== 'soon')
export const SIEGES: readonly SiegeStage[] = STAGES.filter((s): s is SiegeStage => s.mode === 'siege')
/** all feathers the playable stages can give */
export const FEATHERS_MAX = PLAYABLE.length * 3

/** feather bits of a run */
export const FEATHER = { done: 1, guard: 2, extra: 4 } as const
export const bitCount = (n: number): number => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1)

/** the stage before this one among the playable ones: clearing it opens this one */
export function gateOf(key: string): string | null {
  const i = PLAYABLE.findIndex((s) => s.key === key)
  return i > 0 ? PLAYABLE[i - 1]!.key : null
}
