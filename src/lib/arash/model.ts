/* What the server tells the page about «آرش کمانگیر». Shared by both, so neither guesses the other's shape. */
import type { Levels } from './content'
import type { RunResult } from './sim'

export const RUN_CODE = /^[a-z2-9]{12}$/
export const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'
export const DIFFICULTY = 'normal'
export const FEATHER_CURRENCY = 'feather'

export interface StageState { key: string; feathers: number; best: number; plays: number; wins: number; open: boolean }
export interface ArashHome {
  name: string
  title: string
  /** feathers the player can spend, and all they have ever earned */
  feathers: number
  earned: number
  totalScore: number
  /** best flight, px */
  bestRange: number
  levels: Levels
  stages: StageState[]
  /** what the last arrow will carry: life kept on the way, people saved */
  soul: number
  people: number
}
export interface ArashStart { code: string; stage: string; seed: number; levels: Levels; soul: number; people: number; ruleset: number }
export interface ArashResult {
  result: RunResult
  /** feather bits this run added to what the player already had on the stage */
  fresh: number
  /** the best score of the stage before this run */
  before: number
  home: ArashHome
}
export interface BoardRow { rank: number; name: string; tag: string; title: string; score: number; mine?: boolean }
export interface ArashBoard { board: string; rows: BoardRow[]; mine: BoardRow | null }
