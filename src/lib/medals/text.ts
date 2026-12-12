/* The words of the medals pages that depend on a reader's standing. Pure, so they can be tested. */
import { fa } from '../format'
import { GRADE_NAMES, isContributionMedal, type Standing } from './rules'

/** what the reader does next, in a few words */
export function nextLine(s: Standing): string {
  if (s.next === null) return 'بالاترین درجه را داری'
  if (isContributionMedal(s.medal)) return s.grade === 0 ? 'یک پیشنهاد اصلاحِ پذیرفته‌شده' : `${fa(Math.max(1, s.needed - s.have))} پیشنهاد پذیرفته‌شدهٔ دیگر برای ${GRADE_NAMES[s.next]}`
  if (s.medal.dynasty === null) return `${fa(Math.max(0, s.total - s.have))} دودمان دیگر`
  if (s.grade === 0) return 'صفحهٔ دودمان را بخوان'
  return `${fa(Math.max(1, s.needed - s.have))} فرمانروای دیگر برای ${GRADE_NAMES[s.next]}`
}

/** how far the reader is toward the next grade, as «۳ از ۶»; null when there is no next grade or nothing to count */
export function progressLine(s: Standing): string | null {
  if (s.next === null) return null
  if (isContributionMedal(s.medal)) return `${fa(s.have)} از ${fa(s.needed)} پیشنهاد`
  if (s.grade === 0) return null
  if (s.medal.dynasty === null) return `${fa(s.have)} از ${fa(s.total)}`
  return `${fa(Math.min(s.have, s.needed))} از ${fa(s.needed)} فرمانروا`
}

/** the rule of one grade of a dynasty medal, for the medal's page */
export function gradeRule(grade: 1 | 2 | 3, needs: { silver: number; gold: number }): string {
  if (grade === 1) return 'صفحهٔ دودمان را بخوان'
  return `صفحهٔ دودمان و پروندهٔ ${fa(grade === 2 ? needs.silver : needs.gold)} فرمانروای آن را بخوان`
}
