/* The browser's passport: the 'passport' namespace of the shared progress store (lib/progress/store), always read
 * through parsePassport, so a corrupted or foreign value is an empty passport, never an error. */
import { progressStore } from '../progress/store'
import { EMPTY_PASSPORT, earn, mergeRecords, parsePassport, type PassportState, type StampRecord } from './state'
import type { StampId } from './stamps'

const KEY = 'passport'

export interface EarnResult { added: StampId[]; before: PassportState; after: PassportState }

export const passportStore = {
  /** the passport on this device; empty during SSR */
  read(): PassportState {
    if (typeof window === 'undefined') return EMPTY_PASSPORT
    return parsePassport(progressStore().get<unknown>(KEY, null))
  },
  /** stamps not held yet are added now; writes only when something is new */
  earn(ids: readonly StampId[], at = Date.now()): EarnResult {
    const before = passportStore.read()
    const after = earn(before, ids, at)
    if (after !== before) progressStore().set(KEY, after)
    return { added: ids.filter((id, i) => !(id in before.stamps) && id in after.stamps && ids.indexOf(id) === i), before, after }
  },
  /** union with records from the account; writes only when something changed */
  merge(records: readonly StampRecord[]): PassportState {
    const before = passportStore.read()
    const after = mergeRecords(before, records)
    if (after !== before) progressStore().set(KEY, after)
    return after
  },
  clear() { progressStore().set(KEY, EMPTY_PASSPORT) },
  subscribe(fn: () => void) { return progressStore().subscribe((k) => { if (k === KEY) fn() }) },
}
