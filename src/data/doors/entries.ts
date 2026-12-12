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
import { FAITHS } from './faiths'
import { INVENTIONS } from './inventions'
import { ARCHITECTURE } from './architecture'
import { MEDICINE } from './medicine'
import { SCHOOLS } from './schools'
import { CRAFTS } from './crafts'
import { FOOD } from './food'
import { MILITARY } from './military'
import { BAZAARS } from './bazaars'
import { GEOGRAPHY } from './geography'
import { PLACENAMES } from './placenames'
import { FIRSTS } from './firsts'
import { LIBERTY } from './liberty'
import { DEBATES } from './debates'
import { PRIMARY } from './primary'
import { TAXES } from './taxes'
import { WATER } from './water'
import { ADVICE } from './advice'
import { CONCESSIONS } from './concessions'
import { ANSWERS } from './answers'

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
  faiths: FAITHS,
  inventions: INVENTIONS,
  architecture: ARCHITECTURE,
  medicine: MEDICINE,
  schools: SCHOOLS,
  crafts: CRAFTS,
  food: FOOD,
  military: MILITARY,
  bazaars: BAZAARS,
  geography: GEOGRAPHY,
  placenames: PLACENAMES,
  firsts: FIRSTS,
  liberty: LIBERTY,
  debates: DEBATES,
  primary: PRIMARY,
  taxes: TAXES,
  water: WATER,
  advice: ADVICE,
  concessions: CONCESSIONS,
  answers: ANSWERS,
}
