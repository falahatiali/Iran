import type { DoorData } from './types'
import { MYTHS } from './myths'

/** key → intro and entries, one file per door */
export const DOOR_DATA: Record<string, DoorData> = {
  myths: MYTHS,
}
