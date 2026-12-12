import type { DoorData } from './types'
import { MYTHS } from './myths'
import { THINKERS } from './thinkers'
import { POETS } from './poets'
import { CAPITALS } from './capitals'
import { TRAVELERS } from './travelers'
import { HISTORIANS } from './historians'
import { TREATIES } from './treaties'
import { NEIGHBORS } from './neighbors'
import { OWNERSHIP } from './ownership'
import { LAW } from './law'
import { LANGUAGES } from './languages'

/** key → intro and entries, one file per door */
export const DOOR_DATA: Record<string, DoorData> = {
  myths: MYTHS,
  thinkers: THINKERS,
  poets: POETS,
  capitals: CAPITALS,
  travelers: TRAVELERS,
  historians: HISTORIANS,
  treaties: TREATIES,
  neighbors: NEIGHBORS,
  ownership: OWNERSHIP,
  law: LAW,
  languages: LANGUAGES,
}
