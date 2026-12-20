/* Dynamic content loaders for the 5 default email campaign templates.
 * Reads real data directly from the repository corpus (Hafez, Saadi Ghazaliyat, Masnavi, OnThisDay, Chistan, Dynasties).
 * Server-only; never bundled into client JS. */
import fs from 'node:fs'
import path from 'node:path'
import { dynasties } from '../../data/dynasties'
import { findWhatsNewBySlug, getSpotlightEntries, WHATS_NEW_ENTRIES } from '../../data/whatsNew'
import { dayNumber, fromDayNumber, isoDate, tehranToday, type YMD } from '../../lib/daily/calendar'
import type { DayEntry } from '../../lib/daily/types'
import { fa } from '../../lib/format'
import type { CampaignOptions } from '../../lib/campaigns'
import { buildPuzzle } from '../daily/chistan'
import { onThisDay } from '../daily/onThisDay'

export interface CoupletWithMeaning {
  a: string
  b: string
  meaning: string | null
}

export interface HafezPick {
  n: number
  title: string
  gist: string
  metre: string | null
  couplets: CoupletWithMeaning[]
  href: string
}

export interface WeekInHistoryPick {
  weekLabel: string
  events: {
    when: string
    yearLabel: string
    title: string
    page: string
    source: string | null
    href: string
  }[]
  chistan: {
    number: number
    clueLabel: string
    clueLead: string | null
    clueText: string
    href: string
  }
}

export interface WinbackPick {
  totalDynasties: number
  stampCount: number
  remaining: number
  highlight: {
    kind: 'cylinder' | 'monuments'
    title: string
    body: string
    href: string
    cta: string
  }
}

export interface PoetrySpotlightPick {
  source: 'masnavi' | 'saadi'
  poetLabel: string
  workLabel: string
  heading: string
  summary: string | null
  couplets: CoupletWithMeaning[]
  href: string
}

export interface WelcomeTourPick {
  stops: {
    badge: string
    title: string
    summary: string
    href: string
  }[]
}

export interface FeatureSpotlightPick {
  slug: string
  title: string
  subtitle: string
  summary: string
  pitch: string
  category: string
  jalaliDate: string
  highlights: readonly string[]
  path: string
}

function findDataRoot(): string {
  const candidates = [
    path.resolve(process.cwd(), 'src/data'),
    path.resolve(process.cwd(), '../src/data'),
  ]
  for (const c of candidates) if (fs.existsSync(c)) return c
  return candidates[0]
}

function readJson<T>(filePath: string): T | null {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T
  } catch {
    return null
  }
}

/** Stable week index from Tehran date (rotates once every 7 days). */
export function weekIndex(now: Date = new Date()): number {
  return Math.floor(dayNumber(tehranToday(now)) / 7)
}

/** Human-readable Persian week label (e.g. «هفتهٔ آذر ۱۴۰۵»). */
export function persianWeekLabel(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    timeZone: 'Asia/Tehran',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(now)
  return `هفتهٔ ${parts}`
}

interface RawBayt {
  l?: [string, string] | string[]
  m?: { text?: string } | null
}
interface RawGhazal {
  n: number
  metre?: string
  summary?: { text?: string } | null
  bayts?: RawBayt[]
}
interface RawFal {
  n: number
  title?: string
  gist?: string
  bayts?: string[]
}

/** Picks a real Hafez ghazal (1..495) with couplets, meanings, and poetic fal note. */
export function loadHafezPick(options: CampaignOptions = {}, now: Date = new Date()): HafezPick {
  const root = findDataRoot()
  const totalGhazals = 495
  const requested = typeof options.hafezGhazal === 'number' && Number.isFinite(options.hafezGhazal)
    ? Math.max(1, Math.min(totalGhazals, Math.trunc(options.hafezGhazal)))
    : null
  // Spread across the Divan with a prime step so weekly picks feel fresh and varied
  const n = requested ?? (((weekIndex(now) * 37) % totalGhazals) + 1)

  const ghazal = readJson<RawGhazal>(path.join(root, 'library/hafez/text/ghazals', `${n}.json`))
  const fal = readJson<RawFal>(path.join(root, 'library/hafez/fal', `${n}.json`))

  const rawBayts = ghazal?.bayts ?? []
  const selected = rawBayts.slice(0, 4)
  const couplets: CoupletWithMeaning[] = selected.map((b, idx) => ({
    a: b.l?.[0]?.trim() ?? '',
    b: b.l?.[1]?.trim() ?? '',
    meaning: b.m?.text?.trim() || fal?.bayts?.[idx]?.trim() || null,
  })).filter((c) => c.a && c.b)

  return {
    n,
    title: fal?.title?.trim() || `غزل شمارهٔ ${fa(n)} دیوان حافظ`,
    gist: fal?.gist?.trim() || ghazal?.summary?.text?.trim() || 'گزیده‌ای از دیوان حافظ شیرازی همراه با معنی بیت‌به‌بیت در کتابخانهٔ تاریخ ایران.',
    metre: ghazal?.metre?.trim() || null,
    couplets,
    href: `/library/hafez/ghazal/${n}`,
  }
}

const formatYear = (y: number) => (y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`)

/** Pulls real historical events around the current week + today's Chistan riddle. */
export function loadWeekInHistoryPick(now: Date = new Date()): WeekInHistoryPick {
  const today: YMD = tehranToday(now)
  const baseDay = dayNumber(today)
  const seen = new Set<string>()
  const collected: DayEntry[] = []

  // Check today first, then ±3 days to build a rich weekly digest from sourced dossiers
  for (const offset of [0, 1, -1, 2, -2, 3, -3]) {
    const d = fromDayNumber(baseDay + offset)
    const day = onThisDay(d.m, d.d)
    for (const entry of day.entries) {
      if (seen.has(entry.id)) continue
      seen.add(entry.id)
      collected.push(entry)
      if (collected.length >= 4) break
    }
    if (collected.length >= 4) break
  }

  const puzzle = buildPuzzle(isoDate(today))
  const firstClue = puzzle.clues[0]

  return {
    weekLabel: persianWeekLabel(now),
    events: collected.slice(0, 4).map((e) => ({
      when: e.when,
      yearLabel: formatYear(e.y),
      title: e.title,
      page: e.page,
      source: e.sources[0]?.title ?? null,
      href: e.href,
    })),
    chistan: {
      number: puzzle.number,
      clueLabel: firstClue?.label ?? 'سرنخ نخست',
      clueLead: firstClue?.lead ?? null,
      clueText: firstClue?.text ?? 'فرمانروای امروز پشت پرده پنهان شده است؛ با شش شمع نامش را حدس بزنید.',
      href: '/chistan',
    },
  }
}

/** Personalized win-back content using the reader's real passport stamp count. */
export function loadWinbackPick(stampCount: number, options: CampaignOptions = {}): WinbackPick {
  const totalDynasties = dynasties.length
  const safeStamps = Math.max(0, Math.min(totalDynasties, Math.trunc(stampCount)))
  const remaining = Math.max(0, totalDynasties - safeStamps)
  const kind = options.winbackHighlight === 'monuments' ? 'monuments' : 'cylinder'

  const highlight = kind === 'monuments'
    ? {
        kind: 'monuments' as const,
        title: 'بناهای سه‌بعدی تاریخ ایران را از نزدیک ببینید',
        body: 'از تخت‌جمشید و طاق کسری تا میدان نقش جهان: مدل‌های سه‌بعدی و تعاملی بناهای ماندگار ایران را در مرورگر بچرخانید و جزئیات معماری آن‌ها را بخوانید.',
        href: '/monuments',
        cta: 'تماشای بناهای سه‌بعدی',
      }
    : {
        kind: 'cylinder' as const,
        title: 'منشور کوروش و میراث آزادی و مالکیت فردی',
        body: 'متن، پیشینهٔ باستان‌شناختی و خوانش روشن منشور کوروش بزرگ را ببینید؛ جایی که شواهد تاریخی از معنای امروزی آزادی و حق مالکیت فردی جدا و روشن روایت شده است.',
        href: '/cylinder',
        cta: 'خواندن صفحهٔ منشور کوروش',
      }

  return {
    totalDynasties,
    stampCount: safeStamps,
    remaining,
    highlight,
  }
}

interface RawMasnaviSection {
  d: number
  n: number
  title: string
  summary?: { text?: string } | null
  bayts?: RawBayt[]
}

/** Picks a real Masnavi section or Saadi ghazal (alternating weekly by default, or pinned via options). */
export function loadPoetrySpotlightPick(options: CampaignOptions = {}, now: Date = new Date()): PoetrySpotlightPick {
  const root = findDataRoot()
  const w = weekIndex(now)
  const source: 'masnavi' | 'saadi' =
    options.poetrySource === 'masnavi' || options.poetrySource === 'saadi'
      ? options.poetrySource
      : (w % 2 === 0 ? 'masnavi' : 'saadi')

  if (source === 'masnavi') {
    const chunk = readJson<Record<string, RawMasnaviSection>>(path.join(root, 'library/masnavi/text/chunks/d1-c0.json'))
    const keys = chunk ? Object.keys(chunk).sort((a, b) => Number(a) - Number(b)) : []
    const pickedKey = keys.length > 0 ? keys[w % keys.length] : null
    const sec = pickedKey && chunk ? chunk[pickedKey] : null
    if (sec) {
      const couplets: CoupletWithMeaning[] = (sec.bayts ?? []).slice(0, 4).map((b) => ({
        a: b.l?.[0]?.trim() ?? '',
        b: b.l?.[1]?.trim() ?? '',
        meaning: b.m?.text?.trim() || null,
      })).filter((c) => c.a && c.b)
      return {
        source: 'masnavi',
        poetLabel: 'مولانا جلال‌الدین بلخی',
        workLabel: `مثنوی معنوی · دفتر ${fa(sec.d)}`,
        heading: sec.title,
        summary: sec.summary?.text?.trim() || null,
        couplets,
        href: `/library/masnavi/daftar/${sec.d}/section/${sec.n}`,
      }
    }
  }

  // Saadi Ghazaliyat fallback or explicit choice (1..637)
  const totalSaadi = 637
  const n = ((w * 29) % totalSaadi) + 1
  const ghazal = readJson<RawGhazal>(path.join(root, 'library/ghazaliyat/text/ghazals', `${n}.json`))
  const couplets: CoupletWithMeaning[] = (ghazal?.bayts ?? []).slice(0, 4).map((b) => ({
    a: b.l?.[0]?.trim() ?? '',
    b: b.l?.[1]?.trim() ?? '',
    meaning: b.m?.text?.trim() || null,
  })).filter((c) => c.a && c.b)

  return {
    source: 'saadi',
    poetLabel: 'سعدی شیرازی',
    workLabel: 'غزلیات سعدی',
    heading: `غزل شمارهٔ ${fa(n)} سعدی شیرازی`,
    summary: ghazal?.summary?.text?.trim() || null,
    couplets,
    href: `/library/ghazaliyat/ghazal/${n}`,
  }
}

/** Curated 5-minute welcome showcase of iiraan.com highlights. */
export function loadWelcomeTourPick(): WelcomeTourPick {
  return {
    stops: [
      {
        badge: '۱ · ریشهٔ آزادی',
        title: 'منشور کوروش و میراث مالکیت فردی',
        summary: 'آشنایی با شواهد تاریخی استوانهٔ کوروش بزرگ و پیوند آن با آزادی، امنیت و حق مالکیت فردی در ایران.',
        href: '/cylinder',
      },
      {
        badge: '۲ · معماری زنده',
        title: 'بناهای سه‌بعدی ایران',
        summary: 'تخت‌جمشید، پاسارگاد و دیگر یادمان‌های ایرانی را به‌صورت سه‌بعدی و تعاملی تماشا کنید.',
        href: '/monuments',
      },
      {
        badge: '۳ · آزمون سرگرم‌کننده',
        title: 'کدام چهرهٔ تاریخ ایران هستی؟',
        summary: 'با دوازده پرسش کوتاه و مستند، ببینید منش شما به کدام شخصیت تاریخ ایران نزدیک‌تر است.',
        href: '/whoami',
      },
      {
        badge: '۴ · گنجینهٔ سخن',
        title: 'کتابخانهٔ ادب فارسی با حالت کتاب‌خوان',
        summary: 'دیوان حافظ، غزلیات سعدی، مثنوی مولانا و شاهنامه با معنی بیت‌به‌بیت، واژه‌نامه و فوکوس مطالعه.',
        href: '/library',
      },
    ],
  }
}

/** Picks a spotlight feature from src/data/whatsNew.ts (pinned via options.featureSlug or rotated weekly). */
export function loadFeatureSpotlightPick(options: CampaignOptions = {}, now: Date = new Date()): FeatureSpotlightPick {
  const pinned = options.featureSlug ? findWhatsNewBySlug(options.featureSlug) : undefined
  const pool = getSpotlightEntries()
  const fallbackPool = pool.length > 0 ? pool : WHATS_NEW_ENTRIES
  const entry = pinned ?? fallbackPool[weekIndex(now) % fallbackPool.length]
  return {
    slug: entry.slug,
    title: entry.title,
    subtitle: entry.subtitle,
    summary: entry.summary,
    pitch: entry.pitch ?? entry.summary,
    category: entry.category,
    jalaliDate: entry.jalaliDate,
    highlights: entry.highlights,
    path: entry.path,
  }
}
