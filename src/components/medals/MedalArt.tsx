/* A medal of the catalog, with its own emblem (MedalFrame holds the rim and the disc). */
import { EMBLEMS } from './emblems'
import { MedalFrame, type MedalFrameProps } from './MedalFrame'
import type { MedalDef } from '../../lib/medals/catalog'

export interface MedalArtProps extends Omit<MedalFrameProps, 'rim' | 'children'> { medal: MedalDef }

export function MedalArt({ medal, ...rest }: MedalArtProps) {
  const Emblem = EMBLEMS[medal.emblem]
  return <MedalFrame rim={medal.rim} {...rest}><Emblem /></MedalFrame>
}
