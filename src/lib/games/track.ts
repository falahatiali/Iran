/* Client-side fire-and-forget game play tracker.
 * Keeps one stable anonymous player token in localStorage so repeat plays count as 1 unique player publicly
 * while recording every round (outcome, moves, duration, meta) cleanly for the admin report. Never throws. */
import { finishGamePlay, recordGamePlay } from '../../server/gameStatsApi'
import type { GameEndReason, GameMode, GameOutcome, GameSlug } from './catalog'

const PLAYER_KEY_STORAGE = 'ih_game_player_v1'

function randomId(bytes = 12): string {
  try {
    const arr = new Uint8Array(bytes)
    crypto.getRandomValues(arr)
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`
  }
}

export function getPlayerToken(): string | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    const existing = localStorage.getItem(PLAYER_KEY_STORAGE)
    if (existing && existing.length >= 12 && existing.length <= 64) return existing
    const fresh = randomId(16)
    localStorage.setItem(PLAYER_KEY_STORAGE, fresh)
    return fresh
  } catch {
    return undefined
  }
}

export interface GamePlayHandle {
  playKey: string
  gameId: GameSlug
  mode: GameMode
  level?: number
  startedAt: number
  finish: (opts?: {
    outcome?: GameOutcome
    endReason?: GameEndReason
    score?: number
    movesCount?: number
    meta?: Record<string, string | number | boolean>
  }) => void
}

/** Record the start of a real game play and return a handle to mark completion when the round finishes. */
export function startGamePlay(input: {
  gameId: GameSlug
  mode?: GameMode
  level?: number
  meta?: Record<string, string | number | boolean>
}): GamePlayHandle {
  const playKey = randomId(12)
  const mode: GameMode = input.mode ?? 'solo'
  const startedAt = Date.now()
  let finished = false

  if (typeof window !== 'undefined') {
    const playerToken = getPlayerToken()
    void recordGamePlay({
      data: {
        playKey,
        gameId: input.gameId,
        mode,
        level: input.level,
        playerToken,
        meta: input.meta,
      },
    }).catch(() => {})
  }

  return {
    playKey,
    gameId: input.gameId,
    mode,
    level: input.level,
    startedAt,
    finish(opts) {
      if (finished || typeof window === 'undefined') return
      finished = true
      const playerToken = getPlayerToken()
      void finishGamePlay({
        data: {
          playKey,
          gameId: input.gameId,
          mode,
          outcome: opts?.outcome ?? 'completed',
          endReason: opts?.endReason,
          level: input.level,
          score: opts?.score,
          movesCount: opts?.movesCount,
          durationMs: Math.max(0, Date.now() - startedAt),
          playerToken,
          meta: opts?.meta,
        },
      }).catch(() => {})
    },
  }
}
