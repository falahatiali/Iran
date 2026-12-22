/* «بازی‌های کهن ایران در مرورگر»:
 * ۱) بازی ۵۸ خانهٔ شهر سوخته و جیرفت (۵۰۰۰ سال پیش)
 * ۲) ۴ معمای کلاسیک شترنج ساسانی (منسوبات ایرانی)
 * ۳) تاس و رمزنگاری نجومی نرد ساسانی (بزرگمهر و انوشیروان) + مسابقهٔ ۵ دوری */

export type AncientGameTab = '58-holes' | 'shatranj' | 'nard-lab'

/* -------------------------------------------------------------------------- */
/* 1) Game of 58 Holes (Shahr-e Sukhteh / Jiroft — ~3000 BCE)                 */
/* -------------------------------------------------------------------------- */

export const FIFTY_EIGHT_GOAL = 29

export const FIFTY_EIGHT_SHORTCUTS: Readonly<Record<number, number>> = {
  6: 19,
  8: 10,
}

export const FIFTY_EIGHT_SETBACKS: Readonly<Record<number, number>> = {
  24: 14,
}

export const FIFTY_EIGHT_EXTRA_TURN = new Set<number>([5, 15, 20, 25])

export interface BinaryStickRoll {
  sticks: readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1]
  steps: number
}

/** 4 ancient binary throwing sticks: count bright sides (1..4); all 4 dark (0) = 5 steps! */
export function rollBinarySticks(rng: () => number = Math.random): BinaryStickRoll {
  const s1: 0 | 1 = rng() >= 0.5 ? 1 : 0
  const s2: 0 | 1 = rng() >= 0.5 ? 1 : 0
  const s3: 0 | 1 = rng() >= 0.5 ? 1 : 0
  const s4: 0 | 1 = rng() >= 0.5 ? 1 : 0
  const sum = s1 + s2 + s3 + s4
  return {
    sticks: [s1, s2, s3, s4],
    steps: sum === 0 ? 5 : sum,
  }
}

export interface FiftyEightLanding {
  finalPos: number
  event: 'normal' | 'shortcut' | 'setback' | 'extra-turn' | 'win' | 'overshoot'
  note: string
}

export function resolveFiftyEightMove(currentPos: number, steps: number): FiftyEightLanding {
  const target = currentPos + steps
  if (target > FIFTY_EIGHT_GOAL) {
    return {
      finalPos: currentPos,
      event: 'overshoot',
      note: `نیاز به عدد دقیق ${FIFTY_EIGHT_GOAL - currentPos} برای ورود به خانهٔ ۲۹ است.`,
    }
  }
  if (target === FIFTY_EIGHT_GOAL) {
    return {
      finalPos: FIFTY_EIGHT_GOAL,
      event: 'win',
      note: 'رسیدن به خانهٔ ۲۹ (تاج شهر سوخته) و پیروزی!',
    }
  }
  if (FIFTY_EIGHT_SHORTCUTS[target] !== undefined) {
    const dest = FIFTY_EIGHT_SHORTCUTS[target]
    return {
      finalPos: dest,
      event: 'shortcut',
      note: `پل میان‌بر باستانی! جهش از خانهٔ ${target} به ${dest}.`,
    }
  }
  if (FIFTY_EIGHT_SETBACKS[target] !== undefined) {
    const dest = FIFTY_EIGHT_SETBACKS[target]
    return {
      finalPos: dest,
      event: 'setback',
      note: `تلهٔ مسیر! بازگشت از خانهٔ ${target} به ${dest}.`,
    }
  }
  if (FIFTY_EIGHT_EXTRA_TURN.has(target)) {
    return {
      finalPos: target,
      event: 'extra-turn',
      note: `خانهٔ خوش‌یمن ${target}! یک نوبت پرتاب اضافه گرفتی.`,
    }
  }
  return {
    finalPos: target,
    event: 'normal',
    note: `حرکت به خانهٔ ${target}.`,
  }
}

/** Generate symmetrical shield/violin track coordinates for Player (left arc) & AI (right arc). */
export function buildFiftyEightTrackCoords(): {
  player: readonly { hole: number; x: number; y: number }[]
  ai: readonly { hole: number; x: number; y: number }[]
} {
  const player: { hole: number; x: number; y: number }[] = []
  const ai: { hole: number; x: number; y: number }[] = []
  for (let h = 1; h <= FIFTY_EIGHT_GOAL; h++) {
    // U-shaped outer climb then inner curve toward the crown at top center
    let px: number
    let py: number
    if (h <= 15) {
      const k = (h - 1) / 14
      px = 78 - Math.sin(k * Math.PI) * 30
      py = 420 - k * 335
    } else if (h < 29) {
      const k = (h - 15) / 14
      px = 78 + k * 145
      py = 85 + Math.sin(k * Math.PI) * 38
    } else {
      px = 240
      py = 52
    }
    const ax = 520 - px
    const ay = py
    player.push({ hole: h, x: Math.round(px), y: Math.round(py) })
    ai.push({ hole: h, x: Math.round(ax), y: Math.round(ay) })
  }
  return { player, ai }
}

/* -------------------------------------------------------------------------- */
/* 2) Sasanian Shatranj — 4 Classic Historical Mansubat Puzzles               */
/* -------------------------------------------------------------------------- */

export type ShatranjPieceType = 'king' | 'ferz' | 'rook' | 'alfil' | 'knight' | 'pawn'

export interface ShatranjPiece {
  id: string
  type: ShatranjPieceType
  color: 'white' | 'black'
  /** 0 = top rank (8), 7 = bottom rank (1) */
  row: number
  /** 0 = file a, 7 = file h */
  col: number
}

export interface ShatranjPuzzle {
  id: string
  title: string
  subtitle: string
  eraLabel: string
  historicalContext: string
  pieces: readonly ShatranjPiece[]
  solution: {
    from: readonly [number, number]
    to: readonly [number, number]
  }
  hint: string
  explanation: string
  etymologyNote: string
}

export const SHATRANJ_PIECE_META: Record<
  ShatranjPieceType,
  { fa: string; whiteGlyph: string; blackGlyph: string; rule: string }
> = {
  king: { fa: 'شاه', whiteGlyph: '♔', blackGlyph: '♚', rule: 'یک خانه در هر جهت' },
  ferz: { fa: 'فرزین', whiteGlyph: '♕', blackGlyph: '♛', rule: 'در شترنج کهن: یک خانهٔ مورب (وزیر/فرزین)' },
  rook: { fa: 'رخ', whiteGlyph: '♖', blackGlyph: '♜', rule: 'خط مستقیم افقی و عمودی' },
  alfil: { fa: 'پیل', whiteGlyph: '♗', blackGlyph: '♝', rule: 'در شترنج کهن: پرش ۲ خانهٔ مورب' },
  knight: { fa: 'اسب', whiteGlyph: '♘', blackGlyph: '♞', rule: 'پرش به شکل L' },
  pawn: { fa: 'پیاده', whiteGlyph: '♙', blackGlyph: '♟', rule: 'یک خانه به جلو، زدن مورب' },
}

export const SHATRANJ_PUZZLES: readonly ShatranjPuzzle[] = [
  {
    id: 'dilaram-finish',
    title: 'منسوبهٔ دلارام — مات با رخ و اسب',
    subtitle: 'مشهورترین معمای شترنج ایرانی (سدهٔ دهم میلادی)',
    eraLabel: 'سدهٔ ۴ هجری / ۱۰ میلادی',
    historicalContext: 'در داستان کهن شترنج ایرانی، دلارام به همسرش که در آستانهٔ باخت بود می‌گوید: «دو رخ را فدا کن و مرا از دست مده!» در پایان این ترکیب، ضربهٔ نهایی رخ و اسب شاه سیاه را مات می‌کند.',
    pieces: [
      { id: 'bk', type: 'king', color: 'black', row: 0, col: 7 },
      { id: 'bp1', type: 'pawn', color: 'black', row: 1, col: 7 },
      { id: 'br1', type: 'rook', color: 'black', row: 0, col: 5 },
      { id: 'wk', type: 'king', color: 'white', row: 6, col: 6 },
      { id: 'wr1', type: 'rook', color: 'white', row: 7, col: 0 },
      { id: 'wn1', type: 'knight', color: 'white', row: 2, col: 6 },
      { id: 'wa1', type: 'alfil', color: 'white', row: 2, col: 5 },
    ],
    solution: { from: [7, 0], to: [0, 0] },
    hint: 'رخ سفید را در ستون کناری به ردیف آخر (a8) برسان؛ اما راهش بسته نیست — ردیف هشتم را ببین!',
    explanation: 'آفرین! رخ سفید به a8 می‌رود و در حالیکه پیل و اسب سفید خانه‌های فرار شاه سیاه را بسته‌اند، ردیف هشتم به «شاه مات» می‌انجامد.',
    etymologyNote: 'اصطلاح جهانی Checkmate دقیقاً از عبارت فارسی «شاه مات» (شاه درمانده و بی‌راه گریز شد) آمده است.',
  },
  {
    id: 'arabian-rook-knight',
    title: 'ماتِ گوشهٔ تیسفون (رخ و اسب)',
    subtitle: 'همکاری کلاسیک رخ و اسب که از شترنج ساسانی تا امروز زنده است',
    eraLabel: 'سنت شترنج ساسانی و عباسی',
    historicalContext: 'در شترنج کهن چون فرزین و پیل برد کوتاه داشتند، هماهنگی رخ و اسب کشنده‌ترین سلاح برای به دام انداختن شاه حریف در گوشهٔ صفحه بود.',
    pieces: [
      { id: 'bk', type: 'king', color: 'black', row: 0, col: 7 },
      { id: 'wk', type: 'king', color: 'white', row: 5, col: 5 },
      { id: 'wn1', type: 'knight', color: 'white', row: 2, col: 5 },
      { id: 'wr1', type: 'rook', color: 'white', row: 1, col: 2 },
    ],
    solution: { from: [1, 2], to: [1, 7] },
    hint: 'اسب سفید روی f6 از خانهٔ h7 دفاع می‌کند و هم‌زمان راه فرار g8 را می‌بندد. رخ سفید به کجا برود؟',
    explanation: 'دقیقاً! رخ سفید به h7 می‌آید؛ اسب سفید هم از رخ دفاع می‌کند و هم خانهٔ g8 را می‌گیرد تا شاه سیاه مات شود.',
    etymologyNote: 'مهرهٔ «رخ» (Rook) در شطرنج جهانی نام خود را از واژهٔ فارسی «رخ» (ارابهٔ جنگی / پرندهٔ افسانه‌ای) گرفته است.',
  },
  {
    id: 'ferz-rook-net',
    title: 'تور فرزین و رخ',
    subtitle: 'قدرتِ گام یک‌خانهٔ مورب فرزین در شترنج ساسانی',
    eraLabel: 'دورهٔ ساسانی تا سامانی',
    historicalContext: 'در شترنج ساسانی، «فرزین» (وزیر) تنها یک خانه به شکل مورب حرکت می‌کرد؛ اما همین یک خانه برای محافظت از رخ در لحظهٔ مات کافی بود.',
    pieces: [
      { id: 'bk', type: 'king', color: 'black', row: 0, col: 4 },
      { id: 'bp1', type: 'pawn', color: 'black', row: 1, col: 3 },
      { id: 'bp2', type: 'pawn', color: 'black', row: 1, col: 5 },
      { id: 'wk', type: 'king', color: 'white', row: 6, col: 4 },
      { id: 'wf1', type: 'ferz', color: 'white', row: 2, col: 3 },
      { id: 'wr1', type: 'rook', color: 'white', row: 4, col: 4 },
    ],
    solution: { from: [4, 4], to: [1, 4] },
    hint: 'فرزین سفید روی d6 به شکل مورب از خانهٔ e7 پشتیبانی می‌کند؛ رخ سفید را مستقیم به قلب دفاع ببر!',
    explanation: 'عالی! رخ سفید روی e7 با پشتیبانی مورب فرزین، شاه سیاه را میان پیاده‌های خودش مات می‌کند.',
    etymologyNote: 'نام «وزیر» (فرزین) در اروپای سده‌های میانه به ملکه (Queen) تغییر یافت و قدرت حرکتش بسیار بیشتر شد.',
  },
  {
    id: 'knight-smothered',
    title: 'ماتِ خفگی اسب ایرانی',
    subtitle: 'پرش غیرقابل مهار اسب بر فراز مهره‌های محاصره‌کننده',
    eraLabel: 'منسوبات الصولی و اللجلاج (سدهٔ ۱۰ میلادی)',
    historicalContext: 'استادان بزرگ شترنج ایرانی چون ابوبکر صولی و لجلاج در بغداد و شیراز نخستین کتاب‌های تحلیل آخر‌بازی شطرنج تاریخ را نوشتند.',
    pieces: [
      { id: 'bk', type: 'king', color: 'black', row: 0, col: 7 },
      { id: 'br1', type: 'rook', color: 'black', row: 0, col: 6 },
      { id: 'bp1', type: 'pawn', color: 'black', row: 1, col: 7 },
      { id: 'bp2', type: 'pawn', color: 'black', row: 1, col: 6 },
      { id: 'wk', type: 'king', color: 'white', row: 6, col: 6 },
      { id: 'wn1', type: 'knight', color: 'white', row: 3, col: 6 },
    ],
    solution: { from: [3, 6], to: [1, 5] },
    hint: 'شاه سیاه در گوشه میان رخ و دو پیادهٔ خودش زندانی است. اسب سفید با یک پرش به کدام خانه کیش و مات می‌دهد؟',
    explanation: 'درود! اسب سفید به f7 می‌پرد و شاه سیاه را در حالی که مهره‌های خودش همهٔ راه‌های فرارش را بسته‌اند، مات خفگی می‌کند.',
    etymologyNote: 'مسیر تاریخی بازی: چاتورانگای هند → چترنگ ساسانی → شترنج ایرانی-اسلامی → Chess اروپایی.',
  },
] as const

export function validateShatranjMove(
  puzzle: ShatranjPuzzle,
  from: readonly [number, number],
  to: readonly [number, number],
): boolean {
  return (
    puzzle.solution.from[0] === from[0] &&
    puzzle.solution.from[1] === from[1] &&
    puzzle.solution.to[0] === to[0] &&
    puzzle.solution.to[1] === to[1]
  )
}

/* -------------------------------------------------------------------------- */
/* 3) Sasanian Nard Astronomical Symbolism & 5-Round Dice Mini-Match          */
/* -------------------------------------------------------------------------- */

export interface NardSymbolItem {
  id: string
  element: string
  countLabel: string
  meaning: string
  detail: string
}

export const NARD_SYMBOLISM: readonly NardSymbolItem[] = [
  {
    id: 'stones',
    element: '۳۰ مهره (۱۵ سپید و ۱۵ سیاه)',
    countLabel: '۳۰ روز ماه',
    meaning: 'سپیدی و سیاهی، نماد روز و شب در چرخهٔ یک ماه است.',
    detail: 'در رسالهٔ پهلوی «گزارش شترنج و نهادن وین‌اردشیر»، بزرگمهر تختهٔ نرد را آیینهٔ جهان و زمان معرفی می‌کند.',
  },
  {
    id: 'points',
    element: '۲۴ خانهٔ تخته',
    countLabel: '۲۴ ساعت شبانه‌روز',
    meaning: 'دوازده خانه در هر نیمه، یادآور ۱۲ ماه سال و ۱۲ برج فلکی است.',
    detail: 'گردش مهره‌ها در دو سوی تخته همانند گردش اختران در سپهر است.',
  },
  {
    id: 'dice',
    element: 'دو تاس شش‌وجهی',
    countLabel: 'مجموع هر دو روی روبه‌رو = ۷',
    meaning: 'عدد ۷ در نجوم باستان نشانهٔ هفت سیارهٔ شناخته‌شده (مهر، ماه، بهرام، تیر، هرمز، ناهید، کیوان) است.',
    detail: 'از دیدگاه فلسفی متن ساسانی، شترنج نماد خرد و اراده است و نرد پیوند ارادهٔ انسان با گردش بخت و سپهر.',
  },
  {
    id: 'bozorgmehr',
    element: 'بزرگمهر بختگان و انوشیروان',
    countLabel: 'سدهٔ ۶ میلادی',
    meaning: 'پاسخ ایرانی به چالش فکری دربار هند در روایت «چترنگ‌نامه».',
    detail: 'بزرگمهر راز چترنگ هندی را گشود و در پاسخ، بازی وین‌اردشیر (نرد) را با رمزنگاری کیهانی ساخت و به هند فرستاد.',
  },
] as const

export type NardStance = 'bold' | 'balanced'

export interface NardRoundResult {
  playerDice: readonly [number, number]
  aiDice: readonly [number, number]
  playerGain: number
  aiGain: number
  note: string
}

export function rollTwoDice(rng: () => number = Math.random): readonly [number, number] {
  const d1 = Math.floor(rng() * 6) + 1
  const d2 = Math.floor(rng() * 6) + 1
  return [d1, d2]
}

export function evaluateNardRound(
  stance: NardStance,
  playerDice: readonly [number, number],
  aiDice: readonly [number, number],
): NardRoundResult {
  const pDouble = playerDice[0] === playerDice[1]
  const aDouble = aiDice[0] === aiDice[1]

  let playerGain = playerDice[0] + playerDice[1] + (pDouble ? 4 : 0)
  let aiGain = aiDice[0] + aiDice[1] + (aDouble ? 3 : 0)

  let note: string
  if (stance === 'bold') {
    if (playerDice[0] + playerDice[1] >= 8 || pDouble) {
      playerGain += 3
      note = 'پیشروی جسورانه جواب داد! ۳ امتیاز اضافه گرفتی.'
    } else {
      playerGain = Math.max(1, playerGain - 2)
      note = 'تاس پایین آمد و ریسک پیشروی ۲ امتیاز کم کرد.'
    }
  } else {
    if (aiGain > playerGain) {
      aiGain = Math.max(2, aiGain - 2)
      note = 'چیدمان محتاطانه و خانه بستن، ۲ امتیاز از پیشروی حریف کم کرد.'
    } else {
      note = 'پیشروی پایدار و بی‌خطر در این دست.'
    }
  }

  return { playerDice, aiDice, playerGain, aiGain, note }
}

export const ANCIENT_GAMES_SOURCES: readonly string[] = [
  'متن پهلوی «گزارش شترنج و نهادن وین‌اردشیر» (Wizārishn ī Chatrang)',
  'گزارش‌های باستان‌شناسی شهر سوخته (منصور سجادی) و جیرفت (یوسف مجیدزاده)',
  'Encyclopaedia Iranica, "Chess" & "Backgammon (Nard)"',
  'H. J. R. Murray, A History of Chess (1913)',
] as const
