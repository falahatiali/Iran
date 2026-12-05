/* The words a wrong guess earns, in the hidden figure's voice: dynasty, direction in time and how far. */
import type { Feedback } from './game'
import { fa } from '../format'

/** «حدود دو سده» rather than «۲۰۳ سال»: the gap as a reader would say it. */
export function gapWords(gap: number): string {
  if (gap < 1) return 'هم‌زمان'
  if (gap < 100) return `${fa(gap)} سال`
  const c = Math.round(gap / 100)
  return `حدود ${['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده'][c] ?? fa(c)} سده`
}

/** The hint a wrong guess earns: dynasty, direction in time and, when known, how far. */
export function hintOf(f: Feedback): string {
  if (f.correct) return 'رازم را گشودید!'
  const dyn = f.sameDynasty ? 'از همان دودمان' : 'از دودمانی دیگر'
  if (f.direction === 'same') return `${dyn} · هم‌زمان به قدرت رسیدیم`
  const when = f.direction === 'later' ? 'پس از' : 'پیش از'
  return f.gap === undefined ? `${dyn} · من ${when} او به قدرت رسیدم` : `${dyn} · من ${gapWords(f.gap)} ${when} او به قدرت رسیدم`
}
