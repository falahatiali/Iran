/* «ماه تو»: one verse for each month, word for word from Ganjoor, with the link to the poem. Written by
 * scripts/extract-ganjoor-month-verses.py (which stops rather than write a couplet it did not find in the poem), so a
 * month never gets a verse that was not checked there. `why` says how the verse belongs to the month or its festival. */
import type { Verse } from '../festivals/types'
import data from './monthVerses.json'

export type MonthVerse = Verse & { m: number; why: string }
export const MONTH_VERSES = data as MonthVerse[]

export const monthVerse = (m: number): MonthVerse | null => MONTH_VERSES.find((v) => v.m === m) ?? null
