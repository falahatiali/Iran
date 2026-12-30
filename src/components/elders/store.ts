/* The interview sheet lives only in this browser (localStorage). Read in effects and handlers, never while rendering. */
import { cleanElder, cleanSheet, ELDER_STORE, type Elder, type Sheet } from '../../lib/elders/model'

export interface Saved { elder: Elder; sheet: Sheet }

export function readSaved(thisYear: number): Saved | null {
  try {
    const j = JSON.parse(localStorage.getItem(ELDER_STORE) ?? 'null') as { elder?: unknown; sheet?: unknown } | null
    const elder = cleanElder(j?.elder, thisYear)
    return elder ? { elder, sheet: cleanSheet(j?.sheet) } : null
  } catch { return null }
}
export function writeSaved(s: Saved | null) {
  try { if (s) localStorage.setItem(ELDER_STORE, JSON.stringify(s)); else localStorage.removeItem(ELDER_STORE) } catch { /* storage denied */ }
}
