/* «کلاس من»: a teacher makes a class, adds lessons, and gives the class its link; students come in with a first
 * name, read and answer; the teacher sees the table. No account is needed on either side: a student is a random
 * key the browser keeps, and the teacher holds a secret key of the class. These are the shapes server and screens
 * share. Pure. */
import { cleanName } from '../birthday/cardName'
import type { Topic } from './lessons'

export const CLASS_CODE = /^[a-z2-9]{7}$/
export const CLASS_KEY = /^[A-Za-z0-9_-]{32,64}$/
export const MAX_STUDENTS = 200
export const MAX_LESSONS = 30
export const CLASS_TITLE_MAX = 30

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const LETTER = /^[\p{L}\p{M}]$/u
const SCRIPT = /^[\p{Script=Arabic}\p{Script=Latin}\p{Script=Inherited}]$/u
const DIGITS = '۰۱۲۳۴۵۶۷۸۹'
/** A class's name: what a name may hold (lib/birthday/cardName) and digits, so «هفتم ۲» can be written. */
export function classTitle(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  let out = ''
  for (const ch of raw.normalize('NFC')) {
    if (ch === '‌') out += ch
    else if (/^[0-9]$/.test(ch)) out += DIGITS[Number(ch)]
    else if (/^[٠-٩]$/.test(ch)) out += DIGITS[ch.charCodeAt(0) - 0x0660]
    else if (DIGITS.includes(ch)) out += ch
    else if (LETTER.test(ch) && SCRIPT.test(ch)) out += ({ 'ي': 'ی', 'ى': 'ی', 'ك': 'ک' } as Record<string, string>)[ch] ?? ch
    else if (/^\s$/u.test(ch)) out += ' '
  }
  out = out.replace(/‌+/g, '‌').replace(/ *‌ */g, '‌').replace(/ +/g, ' ').replace(/^[\s‌]+|[\s‌]+$/g, '')
  const cut = Array.from(out).slice(0, CLASS_TITLE_MAX).join('').replace(/[\s‌]+$/g, '')
  return LETTER.test(Array.from(cut)[0] ?? '') ? cut : null
}
export const studentName = (v: unknown) => cleanName(v)

export interface LessonView { id: number; topic: Topic; title: string; href: string | null; questions: number }
/** a student's standing in one lesson: the first try is the one that counts in the table */
export interface ResultView { first: number; best: number; total: number; tries: number }
export interface StudentRow { id: number; name: string; joinedAt: number; results: Record<number, ResultView> }
export interface ClassView {
  code: string
  title: string
  teacher: string | null
  lessons: LessonView[]
  students: number
  /** this browser's own place in the class, once it has joined */
  me: { name: string; results: Record<number, ResultView> } | null
  /** only for the holder of the teacher's key */
  table: StudentRow[] | null
}
export interface OpenLesson { id: number; title: string; href: string | null; questions: { q: string; options: string[] }[] }
export interface LessonReview { score: number; total: number; counted: boolean; result: ResultView; review: { q: string; options: string[]; answer: number; pick: number; fact: string; href: string }[] }

export const classPath = (code: string) => `/class/${code}`
export const teacherLink = (code: string, key: string) => `/class/${code}#k=${key}`
export const scoreFa = (r: Pick<ResultView, 'first' | 'total'>) => `${fa(r.first)} از ${fa(r.total)}`

/** a student's average over the lessons they did, as a percentage; null when none */
export function averageOf(row: Pick<StudentRow, 'results'>, lessons: readonly LessonView[]): number | null {
  const done = lessons.map((l) => row.results[l.id]).filter((r): r is ResultView => !!r && r.total > 0)
  return done.length ? Math.round((done.reduce((n, r) => n + r.first / r.total, 0) / done.length) * 100) : null
}

/** The class table as CSV (for a spreadsheet): a row per student, a column per lesson (first try). */
export function classCsv(view: Pick<ClassView, 'lessons'>, rows: readonly StudentRow[]): string {
  const cell = (s: string) => `"${s.replace(/"/g, '""')}"`
  const head = ['نام', ...view.lessons.map((l) => l.title), 'میانگین (درصد)'].map(cell).join(',')
  const body = rows.map((r) => [cell(r.name), ...view.lessons.map((l) => (r.results[l.id] ? `${r.results[l.id].first}/${r.results[l.id].total}` : '')), averageOf(r, view.lessons) ?? ''].join(','))
  return '﻿' + [head, ...body].join('\r\n') + '\r\n'
}

export const CLASS_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'مربع' },
  wide: { w: 1200, h: 630, label: 'پیوند' },
} as const
export type ClassSize = keyof typeof CLASS_SIZES
export const isClassSize = (s: unknown): s is ClassSize => typeof s === 'string' && Object.hasOwn(CLASS_SIZES, s)
export const classImagePath = (code: string, size: ClassSize, lessons: number) => `/card/class/${code}/${size}?v=${lessons}`
export const classFileName = (code: string, size: ClassSize) => `iiraan-class-${code}-${size}.png`
export const classInvite = (title: string) => `به کلاس «${title}» در «تاریخ ایران» بیا: درس را بخوان و به پرسش‌ها جواب بده.`

/** what a browser remembers: the classes it teaches (with their keys) and the ones it sits in */
export const CLASS_STORE = 'ih.class.v1'
export interface ClassMemory { teach: Record<string, { key: string; title: string }>; sit: Record<string, { title: string }> }
export function cleanMemory(raw: unknown): ClassMemory {
  const out: ClassMemory = { teach: {}, sit: {} }
  if (!raw || typeof raw !== 'object') return out
  const o = raw as { teach?: unknown; sit?: unknown }
  for (const [code, v] of Object.entries((o.teach && typeof o.teach === 'object' ? o.teach : {}) as Record<string, { key?: unknown; title?: unknown }>)) {
    if (CLASS_CODE.test(code) && typeof v?.key === 'string' && CLASS_KEY.test(v.key)) out.teach[code] = { key: v.key, title: classTitle(v.title) ?? code }
  }
  for (const [code, v] of Object.entries((o.sit && typeof o.sit === 'object' ? o.sit : {}) as Record<string, { title?: unknown }>)) {
    if (CLASS_CODE.test(code)) out.sit[code] = { title: classTitle(v?.title) ?? code }
  }
  return out
}
