/* HTTP edge for Live Moshaereh helpers and instant guest solo play against the computer.
 * The 18,000+ verse corpus stays strictly on the server; the client only receives search hits, 3 suggestions,
 * or the verses exchanged in the current match. */
import { randomInt } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { AppError } from './comments/errors'
import { guard, v } from './http'
import { getMoshaerehCorpus } from './moshaereh/corpus'
import {
  DEFAULT_TURN_SECONDS, MoshaerehError, missMoshaerehTurn, newMoshaerehGame, playMoshaerehVerse, soundMoshaereh,
  type MoshaerehState, type VerseRef,
} from '../lib/moshaereh/rules'

const chance = () => randomInt(0, 2 ** 30) / 2 ** 30

// Simple in-memory rate limiter for helper endpoints
const bucket = new Map<string, number[]>()
function throttle(key: string, max: number, windowMs: number) {
  const t = Date.now()
  const arr = (bucket.get(key) ?? []).filter((x) => t - x < windowMs)
  if (arr.length >= max) { bucket.set(key, arr); throw new AppError('too_many_requests') }
  arr.push(t)
  bucket.set(key, arr)
}

/** Live corpus search filtered by the current required/fallback letter and unused verse ids. */
export const searchMoshaerehVerses = createServerFn({ method: 'POST' })
  .validator(v<{ query: string; letter: string; fallback?: string | null; usedIds?: string[] }>())
  .handler(async ({ data }) => guard(async () => {
    throttle('m-search', 180, 60_000)
    const letter = typeof data.letter === 'string' ? data.letter.slice(0, 2) : ''
    if (!letter) throw new AppError('invalid_input')
    const allowed = data.fallback ? [letter, String(data.fallback).slice(0, 2)] : [letter]
    const used = new Set((data.usedIds ?? []).slice(0, 100).map(String))
    const corpus = getMoshaerehCorpus()
    const verses: VerseRef[] = corpus.search(String(data.query ?? '').slice(0, 120), allowed, used, 8)
    return { verses }
  }))

/** 3 varied authentic verse suggestions (Hafez, Khayyam, Ferdowsi) for beginners. */
export const suggestMoshaerehVerses = createServerFn({ method: 'POST' })
  .validator(v<{ letter: string; fallback?: string | null; usedIds?: string[] }>())
  .handler(async ({ data }) => guard(async () => {
    throttle('m-suggest', 120, 60_000)
    const letter = typeof data.letter === 'string' ? data.letter.slice(0, 2) : ''
    if (!letter) throw new AppError('invalid_input')
    const allowed = data.fallback ? [letter, String(data.fallback).slice(0, 2)] : [letter]
    const used = new Set((data.usedIds ?? []).slice(0, 100).map(String))
    const corpus = getMoshaerehCorpus()
    const verses: VerseRef[] = corpus.suggest(allowed, used, 3, chance)
    return { verses }
  }))

/** Start an instant solo match against the computer without requiring sign-in. */
export const guestMoshaerehStart = createServerFn({ method: 'POST' })
  .validator(v<{ level?: number }>())
  .handler(async ({ data }) => guard(async () => {
    throttle('m-guest-start', 60, 60_000)
    const level = [1, 2, 3].includes(Number(data.level)) ? (Number(data.level) as 1 | 2 | 3) : 2
    const corpus = getMoshaerehCorpus()
    const opening = corpus.pickOpening(chance)
    const used = new Set([opening.id])
    const { fallback } = corpus.fallbackFor(opening.last, used)
    const now = Date.now()
    const state = newMoshaerehGame(opening, 0, now, fallback, DEFAULT_TURN_SECONDS, true)
    return { state, level, now, corpusTotal: corpus.total }
  }))

/** Validate one guest turn on the server and reply with the computer's verse. */
export const guestMoshaerehTurn = createServerFn({ method: 'POST' })
  .validator(v<{ state: unknown; level?: number; action: { type: 'play' | 'pass' | 'timeout'; verseId?: string; text?: string } }>())
  .handler(async ({ data }) => guard(async () => {
    throttle('m-guest-turn', 180, 60_000)
    if (!soundMoshaereh(data.state)) throw new AppError('invalid_input')
    const level = [1, 2, 3].includes(Number(data.level)) ? (Number(data.level) as 1 | 2 | 3) : 2
    const corpus = getMoshaerehCorpus()
    const now = Date.now()
    let st: MoshaerehState = data.state
    const act = data.action

    try {
      if (act.type === 'pass' || act.type === 'timeout') {
        st = missMoshaerehTurn(st, 0, act.type, now)
      } else if (act.type === 'play') {
        const used = new Set(st.usedIds)
        const allowed = st.fallbackLetter ? [st.requiredLetter, st.fallbackLetter] : [st.requiredLetter]
        let verse: VerseRef | null = null
        if (act.verseId) {
          verse = corpus.byId(String(act.verseId))
          if (!verse) throw new AppError('verse_not_found')
        } else {
          const m = corpus.matchInput(String(act.text ?? ''), allowed, used)
          if (!m.ok) throw new AppError(m.error)
          verse = m.verse
        }
        const nextUsed = new Set(used); nextUsed.add(verse.id)
        const { fallback } = corpus.fallbackFor(verse.last, nextUsed)
        st = playMoshaerehVerse(st, 0, verse, now, fallback)
      } else {
        throw new AppError('invalid_input')
      }
    } catch (e) {
      if (e instanceof MoshaerehError) throw new AppError(e.code)
      throw e
    }

    // Bot replies immediately if game is still live and it is seat 1's turn
    if (st.phase === 'play' && st.turn === 1) {
      const used = new Set(st.usedIds)
      const allowed = st.fallbackLetter ? [st.requiredLetter, st.fallbackLetter] : [st.requiredLetter]
      const botPick = (level === 1 && chance() < 0.08) ? null : corpus.pickBotVerse(allowed, used, level, chance)
      if (botPick) {
        const nextUsed = new Set(used); nextUsed.add(botPick.id)
        const { fallback } = corpus.fallbackFor(botPick.last, nextUsed)
        st = playMoshaerehVerse(st, 1, botPick, now + 400, fallback)
      } else {
        st = missMoshaerehTurn(st, 1, 'pass', now + 400)
      }
    }

    return { state: st, now: Date.now() }
  }))
