/* Shared interactive stage for Live Moshaereh (used by both instant solo play and online arena tables). */
import { useEffect, useRef, useState } from 'react'
import { fa } from '../../lib/format'
import { INITIAL_LIVES, type MoshaerehState, type Seat, type VerseRef } from '../../lib/moshaereh/rules'
import { searchMoshaerehVerses, suggestMoshaerehVerses } from '../../server/moshaerehApi'

export interface MoshaerehStageProps {
  state: MoshaerehState
  mySeat: Seat | -1
  players: [string, string]
  playing: boolean
  busy: boolean
  skew: number
  error: string | null
  /** arena table code when online (enables PNG share card route /card/moshaereh/<code>/<size>) */
  tableCode?: string
  onPlayVerse: (payload: { verseId?: string; text?: string }) => Promise<boolean>
  onPass: () => Promise<boolean>
  onTimeout?: () => void
  onRematch?: () => void
}

function Lives({ count }: { count: number }) {
  return (
    <span className="ms-lives" aria-label={`${fa(count)} جان باقی‌مانده`}>
      {Array.from({ length: INITIAL_LIVES }, (_, i) => (
        <span key={i} style={{ opacity: i < count ? 1 : 0.22 }}>🕯️</span>
      ))}
    </span>
  )
}

export function MoshaerehStage({
  state, mySeat, players, playing, busy, skew, error, tableCode, onPlayVerse, onPass, onTimeout, onRematch,
}: MoshaerehStageProps) {
  const [text, setText] = useState('')
  const [hits, setHits] = useState<VerseRef[]>([])
  const [suggestions, setSuggestions] = useState<VerseRef[]>([])
  const [loadingSug, setLoadingSug] = useState(false)
  const [secsLeft, setSecsLeft] = useState(state.turnSeconds)
  const [copiedText, setCopiedText] = useState(false)
  const timeoutFired = useRef<number>(0)
  const streamRef = useRef<HTMLDivElement | null>(null)

  const myTurn = playing && state.phase === 'play' && mySeat !== -1 && state.turn === mySeat

  // Countdown timer synced to server turnDeadline + skew
  useEffect(() => {
    if (!playing || state.phase !== 'play' || state.turnDeadline <= 0) {
      setSecsLeft(state.turnSeconds)
      return
    }
    const tick = () => {
      const nowServer = Date.now() + skew
      const left = Math.max(0, Math.ceil((state.turnDeadline - nowServer) / 1000))
      setSecsLeft(left)
      if (left === 0 && onTimeout && timeoutFired.current !== state.turnDeadline) {
        timeoutFired.current = state.turnDeadline
        onTimeout()
      }
    }
    tick()
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [playing, state.phase, state.turnDeadline, state.turnSeconds, skew, onTimeout])

  // Clear search/suggestions when turn or letter changes
  useEffect(() => {
    setHits([])
    setSuggestions([])
  }, [state.requiredLetter, state.history.length])

  // Auto-scroll verse stream to newest entry
  useEffect(() => {
    const el = streamRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [state.history.length])

  // Live debounced corpus search as the user types
  useEffect(() => {
    const q = text.trim()
    if (!myTurn || q.length < 2) { setHits([]); return }
    const id = setTimeout(() => {
      void searchMoshaerehVerses({
        data: { query: q, letter: state.requiredLetter, fallback: state.fallbackLetter, usedIds: state.usedIds },
      }).then((r) => {
        if (r.ok) setHits(r.verses)
      }).catch(() => {})
    }, 200)
    return () => clearTimeout(id)
  }, [text, myTurn, state.requiredLetter, state.fallbackLetter, state.usedIds])

  const askSuggestions = async () => {
    if (!myTurn || loadingSug) return
    setLoadingSug(true)
    const r = await suggestMoshaerehVerses({
      data: { letter: state.requiredLetter, fallback: state.fallbackLetter, usedIds: state.usedIds },
    }).catch(() => null)
    setLoadingSug(false)
    if (r && r.ok) setSuggestions(r.verses)
  }

  const submitTyped = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed || !myTurn || busy) return
    const ok = await onPlayVerse({ text: trimmed })
    if (ok) { setText(''); setHits([]); setSuggestions([]) }
  }

  const pickVerse = async (v: VerseRef) => {
    if (!myTurn || busy) return
    const ok = await onPlayVerse({ verseId: v.id })
    if (ok) { setText(''); setHits([]); setSuggestions([]) }
  }

  const pct = Math.max(0, Math.min(1, secsLeft / Math.max(1, state.turnSeconds)))
  const circ = 2 * Math.PI * 36
  const dashOffset = circ * (1 - pct)

  const bestVerses = state.history
    .filter((e): e is Extract<typeof e, { kind: 'verse' }> => e.kind === 'verse')
    .slice(-3)
    .reverse()

  const copyShareText = async () => {
    const lines = [
      `مشاعرهٔ زنده در تاریخ ایران (${players[0]} ${fa(state.scores[0])} بیت · ${players[1]} ${fa(state.scores[1])} بیت)`,
      ...bestVerses.slice(0, 2).map((e) => `«${e.verse.a} / ${e.verse.b}» — ${e.verse.poet}`),
      'iiraan.com/games/moshaereh',
    ]
    try { await navigator.clipboard.writeText(lines.join('\n')); setCopiedText(true); setTimeout(() => setCopiedText(false), 2000) } catch { /* ignore */ }
  }

  return (
    <div style={{ display: 'grid', gap: '1rem' }}>
      {/* HUD: players, lives, required letter & 30s countdown ring */}
      <div className="ms-hud">
        <div className={`ms-pbox${playing && state.phase === 'play' && state.turn === 0 ? ' is-turn' : ''}`}>
          <div style={{ fontWeight: 900 }}>{players[0]}{mySeat === 0 && players[0] !== 'تو' ? ' (تو)' : ''}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.5rem' }}>
            <Lives count={state.lives[0]} />
            <span className="ms-fine">{fa(state.scores[0])} بیت</span>
          </div>
        </div>

        <div className="ms-letter-box">
          <div className="ms-timer-wrap" aria-live="polite">
            <svg className="ms-timer-svg" viewBox="0 0 84 84" aria-hidden="true">
              <circle cx="42" cy="42" r="36" className="ms-timer-bg" />
              <circle cx="42" cy="42" r="36" className={`ms-timer-fg${secsLeft <= 8 ? ' is-low' : ''}`} strokeDasharray={circ} strokeDashoffset={dashOffset} />
            </svg>
            <div style={{ display: 'grid', justifyItems: 'center' }}>
              <span className="ms-letter" data-testid="required-letter">{state.requiredLetter}</span>
              <span className="ms-sec">{playing && state.phase === 'play' ? `${fa(secsLeft)} ث` : 'پایان'}</span>
            </div>
          </div>
          {state.fallbackLetter && (
            <span className="ms-fine" style={{ color: '#8ff5eb' }}>حرف نادر: با «{state.fallbackLetter}» هم مجاز است</span>
          )}
        </div>

        <div className={`ms-pbox${playing && state.phase === 'play' && state.turn === 1 ? ' is-turn' : ''}`}>
          <div style={{ fontWeight: 900 }}>{players[1]}{mySeat === 1 && players[1] !== 'تو' ? ' (تو)' : ''}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.5rem' }}>
            <Lives count={state.lives[1]} />
            <span className="ms-fine">{fa(state.scores[1])} بیت</span>
          </div>
        </div>
      </div>

      {error && <div className="ms-banner is-warn" role="alert">{error}</div>}

      {/* Exchanged verses stream */}
      <div className="ms-stream" ref={streamRef} aria-label="بیت‌های خوانده‌شده">
        {state.history.map((entry, idx) => {
          if (entry.kind === 'miss') {
            const who = players[entry.seat]
            return (
              <div key={idx} className="ms-miss-row">
                {entry.reason === 'timeout' ? `زمانِ ${who} روی حرف «${entry.letter}» تمام شد (۱ جان کم شد).` : `${who} از حرف «${entry.letter}» گذشت (۱ جان کم شد).`}
              </div>
            )
          }
          const isOpening = entry.seat === 'opening'
          const isMe = !isOpening && entry.seat === mySeat
          const who = entry.seat === 'opening' ? 'بیت آغاز (سایت)' : players[entry.seat]
          return (
            <article key={idx} className={`ms-verse-card${isOpening ? ' is-opening' : isMe ? ' is-me' : ''}`}>
              <div className="ms-verse-lines">
                <span>{entry.verse.a}</span>
                <span>{entry.verse.b}</span>
              </div>
              <div className="ms-verse-meta">
                <span>{who} · <b>{entry.verse.poet}</b></span>
                <a href={entry.verse.href} target="_blank" rel="noreferrer">{entry.verse.source}</a>
              </div>
            </article>
          )
        })}
      </div>

      {/* Composer when it's player's turn */}
      {state.phase === 'play' && playing && mySeat !== -1 && (
        <div className="ms-composer">
          {myTurn ? (
            <>
              <form onSubmit={submitTyped} className="ms-input-row">
                <input
                  type="text"
                  className="ms-input"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={`بیتی با حرف «${state.requiredLetter}» بنویس یا واژه‌ای جستجو کن…`}
                  disabled={busy}
                  aria-label="نوشتن بیت برای مشاعره"
                />
                <button type="submit" className="ms-btn" disabled={busy || !text.trim()}>بفرست</button>
              </form>
              <div className="ms-actions">
                <button type="button" className="ms-btn is-ghost" disabled={busy || loadingSug} onClick={() => { void askSuggestions() }}>
                  {loadingSug ? 'در حال جستجو…' : '۳ پیشنهاد از گنجینه'}
                </button>
                <button type="button" className="ms-btn is-ghost" disabled={busy} onClick={() => { void onPass() }}>
                  رد شدن (۱ جان)
                </button>
              </div>

              {(hits.length > 0 || suggestions.length > 0) && (
                <div className="ms-suggestions" aria-label="پیشنهادهای شعر">
                  {(hits.length > 0 ? hits : suggestions).map((v) => (
                    <button key={v.id} type="button" className="ms-sug-btn" disabled={busy} onClick={() => { void pickVerse(v) }}>
                      <span>{v.a} / {v.b}</span>
                      <span className="ms-sug-meta">{v.poet} · {v.source} · حرف پایانی: «{v.last}»</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="ms-fine" style={{ textAlign: 'center' }}>در انتظار بیتِ {players[state.turn]} با حرف «{state.requiredLetter}»…</p>
          )}
        </div>
      )}

      {/* End of match + shareable card */}
      {state.phase === 'over' && state.result && (
        <div className="ms-share-card" role="status">
          <h3 style={{ fontSize: '1.3rem', color: 'var(--gold-2)', textAlign: 'center' }}>
            {state.result.winner === null
              ? 'مشاعره برابر شد!'
              : state.result.winner === mySeat
                ? 'آفرین! برندهٔ مشاعره شدی.'
                : `${players[state.result.winner]} برندهٔ مشاعره شد.`}
          </h3>
          <p className="ms-fine" style={{ textAlign: 'center' }}>
            {players[0]}: {fa(state.scores[0])} بیت · {players[1]}: {fa(state.scores[1])} بیت
          </p>
          {tableCode && (
            <img
              className="ms-share-img"
              src={`/card/moshaereh/${tableCode}/post`}
              alt="کارت اشتراک مشاعرهٔ زنده"
              loading="lazy"
            />
          )}
          <div className="ms-actions" style={{ justifyContent: 'center' }}>
            {tableCode && (
              <>
                <a className="ms-btn" href={`/card/moshaereh/${tableCode}/story`} download={`moshaereh-${tableCode}-story.png`}>دانلود کارت استوری</a>
                <a className="ms-btn is-quiet" href={`/card/moshaereh/${tableCode}/square`} download={`moshaereh-${tableCode}-square.png`}>کارت مربعی</a>
              </>
            )}
            <button type="button" className="ms-btn is-ghost" onClick={() => { void copyShareText() }}>
              {copiedText ? 'متن نتیجه کپی شد ✓' : 'کپی متن برای اشتراک'}
            </button>
            {onRematch && (
              <button type="button" className="ms-btn" onClick={onRematch}>دست تازه</button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
