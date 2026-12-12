/* The drawing of every emblem, by id (see lib/medals/catalog.ts). Each is drawn from the three tones of the medal's metal
 * (--a light, --b middle, --c dark) inside a disc of radius 70 around the centre of a 200 × 200 box. */
import type { ReactNode } from 'react'
import type { EmblemId } from '../../lib/medals/catalog'
import * as ancient from './emblemsAncient'
import * as medieval from './emblemsMedieval'
import * as later from './emblemsLater'

export const EMBLEMS: Record<EmblemId, () => ReactNode> = {
  ziggurat: ancient.ziggurat, sevenWalls: ancient.sevenWalls, rosette: ancient.rosette, anchor: ancient.anchor, bow: ancient.bow,
  reliefArch: ancient.reliefArch, fireAltar: ancient.fireAltar, wingedCrown: ancient.wingedCrown, cylinder: ancient.cylinder,
  arcade: medieval.arcade, towerPlain: medieval.towerPlain, cragFort: medieval.cragFort, mausoleum: medieval.mausoleum,
  swords: medieval.swords, cauldron: medieval.cauldron, woodland: medieval.woodland, archGate: medieval.archGate,
  towerFlanged: medieval.towerFlanged, arches: medieval.arches, portal: medieval.portal, scroll: medieval.scroll,
  minaretStar: medieval.minaretStar, astrolabe: medieval.astrolabe, book: medieval.book, domeDrum: medieval.domeDrum,
  coneDome: medieval.coneDome, rose: medieval.rose, minaretTall: medieval.minaretTall, crown: medieval.crown,
  reedPen: medieval.reedPen, bookPen: medieval.bookPen, castleHill: medieval.castleHill, minaret: medieval.minaret,
  iwanMinarets: later.iwanMinarets, tileArch: later.tileArch, latticeDome: later.latticeDome, octagonDome: later.octagonDome,
  cypress: later.cypress, citadel: later.citadel, quatrefoilCap: later.quatrefoilCap, roundTowers: later.roundTowers,
  lionSun: later.lionSun, shahyad: later.shahyad, mountain: later.mountain,
}
