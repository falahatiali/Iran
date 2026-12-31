/* The interview sheet lives only in this browser (localStorage); the storage helpers are shared (lib/keepsake). */
import { loadKeep, saveKeep } from '../../lib/keepsake/store'
import { cleanElder, cleanSheet, ELDER_STORE, type Elder, type Sheet } from '../../lib/elders/model'

export interface Saved { elder: Elder; sheet: Sheet }

export function readSaved(thisYear: number): Saved | null {
  return loadKeep(ELDER_STORE, (raw) => {
    const j = raw as { elder?: unknown; sheet?: unknown } | null
    const elder = cleanElder(j?.elder, thisYear)
    return elder ? { elder, sheet: cleanSheet(j?.sheet) } : null
  })
}
export const writeSaved = (s: Saved | null) => saveKeep(ELDER_STORE, s)
