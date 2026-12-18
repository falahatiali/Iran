import type { MonumentBuilder } from './types'
import {
  buildChoghaZanbil,
  buildPasargadae,
  buildPersepolis,
  buildTaqKasra,
} from './ancientBuilders'
import {
  buildArgEBam,
  buildAzadiTower,
  buildGonbadEQabus,
  buildNaqshEJahan,
} from './laterBuilders'

export type { BuiltMonument, MiniMapShape, MonumentBuilder, MonumentWaypoint } from './types'

const BUILDERS: Record<string, MonumentBuilder> = {
  'taq-kasra': buildTaqKasra,
  persepolis: buildPersepolis,
  pasargadae: buildPasargadae,
  'chogha-zanbil': buildChoghaZanbil,
  'arg-e-bam': buildArgEBam,
  'gonbad-e-qabus': buildGonbadEQabus,
  'naqsh-e-jahan': buildNaqshEJahan,
  'azadi-tower': buildAzadiTower,
}

export function getMonumentBuilder(slug: string): MonumentBuilder {
  return BUILDERS[slug] ?? buildTaqKasra
}
