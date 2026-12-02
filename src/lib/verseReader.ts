/** Preferences and pure helpers for the poetry reader (shared by every library work and the Shahnameh). */

export const VERSE_SIZE_STEPS = [0.88, 1, 1.12, 1.26, 1.42] as const
export const VERSE_THEMES = ['auto', 'paper', 'sepia', 'night'] as const
export const VERSE_FONTS = ['naskh', 'nastaliq'] as const

export type VerseTheme = (typeof VERSE_THEMES)[number]
export type VerseFont = (typeof VERSE_FONTS)[number]

export interface VersePrefs { size: number; theme: VerseTheme; font: VerseFont; focus: boolean }

export const DEFAULT_VERSE_PREFS: VersePrefs = { size: 1, theme: 'auto', font: 'naskh', focus: false }
export const VERSE_STORAGE_KEY = 'iiraan.verse.v1'

export const THEME_LABELS: Record<VerseTheme, string> = { auto: 'پیش‌فرض', paper: 'کاغذ', sepia: 'کهربایی', night: 'شب' }
export const FONT_LABELS: Record<VerseFont, string> = { naskh: 'نسخ', nastaliq: 'نستعلیق' }

const oneOf = <T extends string>(list: readonly T[], v: unknown, d: T): T => (list as readonly unknown[]).includes(v) ? (v as T) : d

export function normalizeVersePrefs(raw: unknown): VersePrefs {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const n = typeof o.size === 'number' && Number.isFinite(o.size) ? Math.round(o.size) : DEFAULT_VERSE_PREFS.size
  return {
    size: Math.min(VERSE_SIZE_STEPS.length - 1, Math.max(0, n)),
    theme: oneOf(VERSE_THEMES, o.theme, DEFAULT_VERSE_PREFS.theme),
    font: oneOf(VERSE_FONTS, o.font, DEFAULT_VERSE_PREFS.font),
    focus: o.focus === true,
  }
}

export function parseVersePrefs(stored: string | null | undefined): VersePrefs {
  if (!stored) return { ...DEFAULT_VERSE_PREFS }
  try { return normalizeVersePrefs(JSON.parse(stored)) } catch { return { ...DEFAULT_VERSE_PREFS } }
}

export const isDefaultVersePrefs = (p: VersePrefs) =>
  (Object.keys(DEFAULT_VERSE_PREFS) as (keyof VersePrefs)[]).every((k) => p[k] === DEFAULT_VERSE_PREFS[k])

export const stepSize = (p: VersePrefs, delta: number): VersePrefs => normalizeVersePrefs({ ...p, size: p.size + delta })

export const scaleOf = (p: VersePrefs) => VERSE_SIZE_STEPS[normalizeVersePrefs(p).size]

export interface VerseStorage { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

export function loadVersePrefs(s: VerseStorage | undefined): VersePrefs {
  try { return parseVersePrefs(s?.getItem(VERSE_STORAGE_KEY)) } catch { return { ...DEFAULT_VERSE_PREFS } }
}

export function saveVersePrefs(s: VerseStorage | undefined, p: VersePrefs) {
  try {
    if (isDefaultVersePrefs(p)) s?.removeItem(VERSE_STORAGE_KEY)
    else s?.setItem(VERSE_STORAGE_KEY, JSON.stringify(normalizeVersePrefs(p)))
  } catch { /* private mode: settings just won't persist */ }
}

/** The <html> attributes and custom property a set of prefs maps to (the CSS reads only these). */
export function versePrefAttrs(p: VersePrefs): { theme: string | null; font: string | null; focus: string | null; scale: string } {
  const q = normalizeVersePrefs(p)
  return {
    theme: q.theme === 'auto' ? null : q.theme,
    font: q.font === 'naskh' ? null : q.font,
    focus: q.focus ? '1' : null,
    scale: String(VERSE_SIZE_STEPS[q.size]),
  }
}

/** Runs before paint so a saved theme or size never flashes the default first. */
export const VERSE_BOOT_SCRIPT = `(function(){try{var r=localStorage.getItem(${JSON.stringify(VERSE_STORAGE_KEY)});if(!r)return;var p=JSON.parse(r)||{};var S=${JSON.stringify(VERSE_SIZE_STEPS)};var d=document.documentElement;var n=typeof p.size==='number'&&isFinite(p.size)?Math.round(p.size):1;d.style.setProperty('--vr-scale',S[Math.min(S.length-1,Math.max(0,n))]);if(${JSON.stringify(VERSE_THEMES.slice(1))}.indexOf(p.theme)>=0)d.setAttribute('data-vr-theme',p.theme);if(p.font==='nastaliq')d.setAttribute('data-vr-font','nastaliq');if(p.focus===true)d.setAttribute('data-vr-focus','1')}catch(e){}})()`

export const faNum = (n: number) => n.toLocaleString('fa-IR')

/** A bayt (or prose passage) as plain text to copy or share: the lines, then the attribution and its link. */
export function verseShareText(lines: readonly string[], cite: string, url?: string): string {
  const body = lines.map((l) => l.trim()).filter(Boolean).join('\n')
  return [body, `— ${cite}`, url].filter(Boolean).join('\n')
}

/** Index of the next bayt to move to with the keyboard, clamped to the poem. */
export function moveIndex(current: number, delta: number, total: number): number {
  if (total <= 0) return -1
  if (current < 0) return delta > 0 ? 0 : total - 1
  return Math.min(total - 1, Math.max(0, current + delta))
}

/** Share of the poem read, 0..1, counting the current bayt as read. */
export function readProgress(current: number, total: number): number {
  if (total <= 0 || current < 0) return 0
  return Math.min(1, (current + 1) / total)
}

/** Splits text into lines that fit a width, measuring with the caller's function (a canvas in the browser). */
export function fitLines(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const out: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (line && measure(next) > maxWidth) { out.push(line); line = w } else line = next
  }
  if (line) out.push(line)
  return out
}

/** Width of one hemistich column, in em, so the longest hemistich just fits and every column lines up. */
export function columnEm(widths: readonly number[], fontPx: number, slack = 1.03): number | null {
  if (!(fontPx > 0)) return null
  const max = widths.reduce((m, w) => (Number.isFinite(w) && w > m ? w : m), 0)
  return max > 0 ? Math.round((max / fontPx) * slack * 100) / 100 : null
}
