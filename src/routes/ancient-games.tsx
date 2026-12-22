import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  ANCIENT_GAMES_SOURCES,
  FIFTY_EIGHT_EXTRA_TURN,
  FIFTY_EIGHT_GOAL,
  FIFTY_EIGHT_SETBACKS,
  FIFTY_EIGHT_SHORTCUTS,
  NARD_SYMBOLISM,
  SHATRANJ_PIECE_META,
  SHATRANJ_PUZZLES,
  buildFiftyEightTrackCoords,
  evaluateNardRound,
  resolveFiftyEightMove,
  rollBinarySticks,
  rollTwoDice,
  validateShatranjMove,
  type AncientGameTab,
  type BinaryStickRoll,
  type NardRoundResult,
  type NardStance,
} from '../data/ancientGames'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/ancient-games')({
  head: () =>
    seo({
      title: 'بازی‌های کهن ایران در مرورگر: ۵۸ خانهٔ شهر سوخته، شترنج و نرد',
      description: 'بازی‌های کهن ایران در مرورگر: بازی ۵۸ خانهٔ شهر سوخته، چهار معمای شترنج ساسانی و رمزنگاری نجومی نرد بزرگمهر با مسابقه برابر هوش مصنوعی.',
      path: '/ancient-games',
    }),
  component: AncientGamesPage,
})

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const

function Game58Holes() {
  const coords = useMemo(() => buildFiftyEightTrackCoords(), [])
  const [playerPos, setPlayerPos] = useState(0)
  const [aiPos, setAiPos] = useState(0)
  const [turn, setTurn] = useState<'player' | 'ai'>('player')
  const [winner, setWinner] = useState<'player' | 'ai' | null>(null)
  const [lastRoll, setLastRoll] = useState<BinaryStickRoll | null>(null)
  const [log, setLog] = useState<string>('چهار چوبِ تاس را بینداز تا از خانهٔ ۱ به سوی تاج خانهٔ ۲۹ بتازی!')

  const resetGame = () => {
    setPlayerPos(0)
    setAiPos(0)
    setTurn('player')
    setWinner(null)
    setLastRoll(null)
    setLog('بازی تازه آغاز شد. نوبت توست!')
  }

  const handlePlayerRoll = () => {
    if (winner || turn !== 'player') return
    const roll = rollBinarySticks()
    setLastRoll(roll)
    const outcome = resolveFiftyEightMove(playerPos, roll.steps)
    setPlayerPos(outcome.finalPos)

    if (outcome.event === 'win') {
      setWinner('player')
      setLog(`پرتاب تو: ${roll.steps} گام — ${outcome.note}`)
      return
    }
    if (outcome.event === 'extra-turn') {
      setLog(`پرتاب تو: ${roll.steps} گام — ${outcome.note}`)
      return
    }

    // Immediate AI response so the match feels crisp and fluid
    setTurn('ai')
    const aiRoll = rollBinarySticks()
    const aiOutcome = resolveFiftyEightMove(aiPos, aiRoll.steps)
    setAiPos(aiOutcome.finalPos)
    if (aiOutcome.event === 'win') {
      setWinner('ai')
      setLog(`تو ${roll.steps} آوردی (خانهٔ ${outcome.finalPos}). حریف ${aiRoll.steps} آورد و به تاج ۲۹ رسید!`)
      return
    }
    setTurn('player')
    setLog(
      `تو ${roll.steps} گام رفتی (${outcome.note}) | حریف ${aiRoll.steps} آورد و در خانهٔ ${aiOutcome.finalPos} است.`,
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="overflow-hidden rounded-3xl border border-gold/25 bg-obsidian/65 p-4">
          <svg
            viewBox="0 0 520 460"
            role="img"
            aria-label="تختهٔ بازی ۵۸ خانهٔ شهر سوخته و جیرفت"
            className="h-auto w-full"
          >
            {/* Shield-shaped stone board inspired by Shahr-e Sukhteh & Jiroft */}
            <path
              d="M 260 18 C 380 18, 488 95, 488 235 C 488 370, 420 442, 260 442 C 100 442, 32 370, 32 235 C 32 95, 140 18, 260 18 Z"
              fill="rgba(212,175,55,0.08)"
              stroke="rgba(212,175,55,0.45)"
              strokeWidth="3"
            />
            {/* Shortcut arches on player side */}
            <path
              d={`M ${coords.player[5].x} ${coords.player[5].y} Q 155 210 ${coords.player[18].x} ${coords.player[18].y}`}
              fill="none"
              stroke="rgba(45,212,191,0.55)"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
            <path
              d={`M ${coords.player[23].x} ${coords.player[23].y} Q 145 140 ${coords.player[13].x} ${coords.player[13].y}`}
              fill="none"
              stroke="rgba(244,63,94,0.45)"
              strokeWidth="2"
              strokeDasharray="3 4"
            />

            {/* Player 29 holes */}
            {coords.player.map((pt) => {
              const isShortcut = FIFTY_EIGHT_SHORTCUTS[pt.hole] !== undefined
              const isSetback = FIFTY_EIGHT_SETBACKS[pt.hole] !== undefined
              const isLucky = FIFTY_EIGHT_EXTRA_TURN.has(pt.hole)
              const isGoal = pt.hole === FIFTY_EIGHT_GOAL
              const hasPlayer = playerPos === pt.hole
              return (
                <g key={`p-${pt.hole}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isGoal ? 11 : 7.5}
                    fill={
                      hasPlayer
                        ? '#f59e0b'
                        : isGoal
                          ? 'rgba(212,175,55,0.45)'
                          : isShortcut
                            ? 'rgba(45,212,191,0.35)'
                            : isSetback
                              ? 'rgba(244,63,94,0.35)'
                              : isLucky
                                ? 'rgba(245,158,11,0.3)'
                                : 'rgba(248,250,252,0.12)'
                    }
                    stroke={hasPlayer ? '#fff' : 'rgba(212,175,55,0.6)'}
                    strokeWidth={hasPlayer ? 2.5 : 1.2}
                  />
                  {pt.hole % 5 === 0 || pt.hole === 1 || isGoal ? (
                    <text x={pt.x} y={pt.y + 3} textAnchor="middle" fill="#f8fafc" fontSize="8">
                      {pt.hole}
                    </text>
                  ) : null}
                </g>
              )
            })}

            {/* AI 29 holes */}
            {coords.ai.map((pt) => {
              const hasAi = aiPos === pt.hole
              return (
                <g key={`a-${pt.hole}`}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={pt.hole === FIFTY_EIGHT_GOAL ? 11 : 7.5}
                    fill={hasAi ? '#2dd4bf' : 'rgba(248,250,252,0.1)'}
                    stroke={hasAi ? '#fff' : 'rgba(45,212,191,0.5)'}
                    strokeWidth={hasAi ? 2.5 : 1.2}
                  />
                </g>
              )
            })}

            <text x="115" y="428" textAnchor="middle" fill="#f59e0b" fontSize="12" fontWeight="700">
              مسیر تو (مهرهٔ زرین)
            </text>
            <text x="405" y="428" textAnchor="middle" fill="#2dd4bf" fontSize="12" fontWeight="700">
              مسیر حریف (فیروزه‌ای)
            </text>
          </svg>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 lg:col-span-5">
        <div className="rounded-3xl border border-gold/25 bg-surface/80 p-5">
          <h2 className="text-lg font-bold text-ink">بازی ۵۸ خانهٔ شهر سوخته و جیرفت</h2>
          <p className="mt-1 text-xs leading-6 text-ink-soft">
            کهن‌ترین نمونهٔ تختهٔ بازیِ کشف‌شده در شرق ایران (حدود ۳۰۰۰ پیش از میلاد، شهر سوخته و جیرفت):
            دو مسیر ۲۹ خانه‌ای، پل‌های میان‌بر (۶→۱۹ و ۸→۱۰)، تلهٔ ۲۴→۱۴ و خانه‌های خوش‌یمن با پرتاب اضافه (۵، ۱۵، ۲۰، ۲۵).
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl border border-gold/30 bg-gold/10 p-3">
              <div className="text-[11px] text-ink-soft">خانهٔ تو</div>
              <div className="mt-1 text-2xl font-bold text-gold">
                {playerPos} / {FIFTY_EIGHT_GOAL}
              </div>
            </div>
            <div className="rounded-2xl border border-turquoise/30 bg-turquoise/10 p-3">
              <div className="text-[11px] text-ink-soft">خانهٔ حریف</div>
              <div className="mt-1 text-2xl font-bold text-turquoise">
                {aiPos} / {FIFTY_EIGHT_GOAL}
              </div>
            </div>
          </div>

          {/* 4 Binary Throwing Sticks */}
          <div className="mt-4 rounded-2xl border border-ink/10 bg-obsidian/45 p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="text-ink-soft">تاس چوبی چهارگانه:</span>
              <span className="font-bold text-gold">
                {lastRoll ? `${lastRoll.steps} گام` : 'آمادهٔ پرتاب'}
              </span>
            </div>
            <div className="flex justify-center gap-3">
              {(lastRoll?.sticks ?? [1, 0, 1, 0]).map((side, idx) => (
                <div
                  key={idx}
                  className={`h-10 w-6 rounded-full border transition ${
                    side === 1
                      ? 'border-gold bg-gold/80 shadow-sm'
                      : 'border-ink/25 bg-surface/60'
                  }`}
                  title={side === 1 ? 'روی روشن' : 'روی تیره'}
                />
              ))}
            </div>
          </div>

          <p
            aria-live="polite"
            className="mt-3 rounded-xl border border-ink/10 bg-surface/60 p-3 text-xs leading-6 text-ink"
          >
            {log}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePlayerRoll}
              disabled={winner !== null}
              className="flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-bold text-obsidian transition hover:brightness-110 disabled:opacity-50"
            >
              {winner === 'player'
                ? 'پیروز شدی!'
                : winner === 'ai'
                  ? 'حریف پیروز شد'
                  : 'پرتاب تاس چوبی'}
            </button>
            <button
              type="button"
              onClick={resetGame}
              className="rounded-xl border border-ink/20 bg-surface/70 px-4 py-2.5 text-xs font-semibold text-ink hover:border-gold/40"
            >
              شروع دوباره
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ShatranjPuzzlesSection() {
  const [puzzleIdx, setPuzzleIdx] = useState(0)
  const [selectedSquare, setSelectedSquare] = useState<readonly [number, number] | null>(null)
  const [solvedIds, setSolvedIds] = useState<string[]>([])
  const [showHint, setShowHint] = useState(false)
  const [feedback, setFeedback] = useState<string>('')

  const puzzle = SHATRANJ_PUZZLES[puzzleIdx]
  const isSolved = solvedIds.includes(puzzle.id)

  const selectPuzzle = (idx: number) => {
    setPuzzleIdx(idx)
    setSelectedSquare(null)
    setShowHint(false)
    setFeedback('')
  }

  const handleSquareClick = (row: number, col: number) => {
    if (isSolved) return
    const pieceAt = puzzle.pieces.find((p) => p.row === row && p.col === col)

    if (!selectedSquare) {
      if (pieceAt && pieceAt.color === 'white') {
        setSelectedSquare([row, col])
        setFeedback(`مهرهٔ ${SHATRANJ_PIECE_META[pieceAt.type].fa} انتخاب شد؛ حالا خانهٔ مقصد را انتخاب کن.`)
      } else {
        setFeedback('ابتدا یکی از مهره‌های سفید خودت را انتخاب کن.')
      }
      return
    }

    // Clicking another own white piece switches selection
    if (pieceAt && pieceAt.color === 'white') {
      setSelectedSquare([row, col])
      setFeedback(`مهرهٔ ${SHATRANJ_PIECE_META[pieceAt.type].fa} انتخاب شد.`)
      return
    }

    if (validateShatranjMove(puzzle, selectedSquare, [row, col])) {
      setSolvedIds((prev) => (prev.includes(puzzle.id) ? prev : [...prev, puzzle.id]))
      setSelectedSquare(null)
      setFeedback(puzzle.explanation)
    } else {
      setSelectedSquare(null)
      setFeedback('این حرکت به مات نمی‌رسد! دوباره تلاش کن یا از راهنما کمک بگیر.')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {SHATRANJ_PUZZLES.map((p, idx) => {
            const done = solvedIds.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPuzzle(idx)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  idx === puzzleIdx
                    ? 'border-gold bg-gold text-obsidian font-bold'
                    : done
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-ink/15 bg-surface/70 text-ink-soft hover:text-ink'
                }`}
              >
                معمای {idx + 1} {done ? '✓' : ''}
              </button>
            )
          })}
        </div>

        {/* 8x8 Shatranj Board */}
        <div
          dir="ltr"
          className="mx-auto grid aspect-square max-w-[420px] grid-cols-8 overflow-hidden rounded-2xl border-2 border-gold/40 shadow-lg"
        >
          {Array.from({ length: 64 }).map((_, i) => {
            const row = Math.floor(i / 8)
            const col = i % 8
            const isDark = (row + col) % 2 === 1
            const piece = puzzle.pieces.find((p) => {
              if (isSolved && p.row === puzzle.solution.from[0] && p.col === puzzle.solution.from[1]) {
                return false
              }
              return p.row === row && p.col === col
            })
            const movedPiece =
              isSolved && row === puzzle.solution.to[0] && col === puzzle.solution.to[1]
                ? puzzle.pieces.find(
                    (p) => p.row === puzzle.solution.from[0] && p.col === puzzle.solution.from[1],
                  )
                : null
            const activePiece = movedPiece ?? piece
            const isSelected = selectedSquare?.[0] === row && selectedSquare?.[1] === col

            return (
              <button
                key={`sq-${row}-${col}`}
                type="button"
                onClick={() => handleSquareClick(row, col)}
                aria-label={`خانهٔ ${FILES[col]}${8 - row}`}
                className={`relative flex items-center justify-center text-2xl transition sm:text-3xl ${
                  isSelected
                    ? 'bg-gold/60 ring-2 ring-inset ring-white'
                    : isDark
                      ? 'bg-slate-800/90 hover:bg-slate-700'
                      : 'bg-amber-100/20 hover:bg-amber-100/30'
                }`}
              >
                {activePiece ? (
                  <span
                    className={
                      activePiece.color === 'white'
                        ? 'text-amber-200 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                        : 'text-teal-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]'
                    }
                    title={SHATRANJ_PIECE_META[activePiece.type].fa}
                  >
                    {activePiece.color === 'white'
                      ? SHATRANJ_PIECE_META[activePiece.type].whiteGlyph
                      : SHATRANJ_PIECE_META[activePiece.type].blackGlyph}
                  </span>
                ) : null}
                {col === 0 && (
                  <span className="pointer-events-none absolute top-0.5 left-1 text-[9px] text-ink-soft/70">
                    {8 - row}
                  </span>
                )}
                {row === 7 && (
                  <span className="pointer-events-none absolute right-1 bottom-0.5 text-[9px] text-ink-soft/70">
                    {FILES[col]}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:col-span-6">
        <div className="rounded-3xl border border-gold/25 bg-surface/80 p-5 sm:p-6">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-gold">
              {puzzle.eraLabel}
            </span>
            <span className="text-ink-soft">
              حل‌شده: {solvedIds.length} از {SHATRANJ_PUZZLES.length}
            </span>
          </div>
          <h2 className="text-lg font-bold text-ink sm:text-xl">{puzzle.title}</h2>
          <p className="mt-1 text-xs font-medium text-gold/90">{puzzle.subtitle}</p>
          <p className="mt-3 text-xs leading-7 text-ink-soft sm:text-sm">{puzzle.historicalContext}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="rounded-xl border border-turquoise/40 bg-turquoise/10 px-3.5 py-2 text-xs font-semibold text-turquoise hover:bg-turquoise/20"
            >
              {showHint ? 'پنهان‌کردن راهنما' : 'نمایش راهنمای معما'}
            </button>
            {isSolved && puzzleIdx < SHATRANJ_PUZZLES.length - 1 && (
              <button
                type="button"
                onClick={() => selectPuzzle(puzzleIdx + 1)}
                className="rounded-xl bg-gold px-4 py-2 text-xs font-bold text-obsidian hover:brightness-110"
              >
                معمای بعدی ←
              </button>
            )}
          </div>

          {showHint && (
            <p className="mt-3 rounded-xl border border-turquoise/25 bg-turquoise/10 p-3 text-xs leading-6 text-ink">
              {puzzle.hint}
            </p>
          )}

          {feedback && (
            <p
              aria-live="polite"
              className={`mt-3 rounded-xl border p-3 text-xs leading-6 ${
                isSolved
                  ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-gold/30 bg-gold/10 text-ink'
              }`}
            >
              {feedback}
            </p>
          )}

          <div className="mt-4 rounded-2xl border border-ink/10 bg-obsidian/45 p-3.5 text-xs leading-6 text-ink-soft">
            <span className="font-bold text-gold">واژه‌شناسی و تاریخ: </span>
            {puzzle.etymologyNote}
          </div>
        </div>
      </div>
    </div>
  )
}

function NardLabSection() {
  const [stance, setStance] = useState<NardStance>('balanced')
  const [round, setRound] = useState(0)
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAiScore] = useState(0)
  const [lastRound, setLastRound] = useState<NardRoundResult | null>(null)

  const MAX_ROUNDS = 5

  const playRound = () => {
    if (round >= MAX_ROUNDS) return
    const res = evaluateNardRound(stance, rollTwoDice(), rollTwoDice())
    setLastRound(res)
    setPlayerScore((s) => s + res.playerGain)
    setAiScore((s) => s + res.aiGain)
    setRound((r) => r + 1)
  }

  const resetMatch = () => {
    setRound(0)
    setPlayerScore(0)
    setAiScore(0)
    setLastRound(null)
  }

  return (
    <div className="space-y-6">
      {/* 5-round tactical dice race */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-gold/25 bg-surface/80 p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">مسابقهٔ ۵ دست تاسِ نرد ساسانی</h2>
            <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-xs text-gold">
              دست {round.toLocaleString('fa-IR')} از {MAX_ROUNDS.toLocaleString('fa-IR')}
            </span>
          </div>
          <p className="mt-2 text-xs leading-6 text-ink-soft">
            در هر دست سبک بازی خودت را انتخاب کن (چیدمان ایمن یا پیشروی جسورانه) و دو تاس بینداز؛ جفت آوردن امتیاز ویژه دارد!
          </p>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStance('balanced')}
              aria-pressed={stance === 'balanced'}
              className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                stance === 'balanced'
                  ? 'border-turquoise bg-turquoise/20 text-turquoise'
                  : 'border-ink/15 bg-surface/60 text-ink-soft'
              }`}
            >
              چیدمان ایمن (کاهش حملهٔ حریف)
            </button>
            <button
              type="button"
              onClick={() => setStance('bold')}
              aria-pressed={stance === 'bold'}
              className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                stance === 'bold'
                  ? 'border-gold bg-gold/20 text-gold'
                  : 'border-ink/15 bg-surface/60 text-ink-soft'
              }`}
            >
              پیشروی جسورانه (پاداش تاس بالا)
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-2xl border border-gold/30 bg-gold/10 p-3">
              <div className="text-[11px] text-ink-soft">امتیاز تو</div>
              <div className="mt-1 text-2xl font-bold text-gold">{playerScore}</div>
              {lastRound && (
                <div className="mt-1 text-xs text-ink-soft">
                  تاس: [{lastRound.playerDice[0]}، {lastRound.playerDice[1]}] (+{lastRound.playerGain})
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-turquoise/30 bg-turquoise/10 p-3">
              <div className="text-[11px] text-ink-soft">امتیاز حریف</div>
              <div className="mt-1 text-2xl font-bold text-turquoise">{aiScore}</div>
              {lastRound && (
                <div className="mt-1 text-xs text-ink-soft">
                  تاس: [{lastRound.aiDice[0]}، {lastRound.aiDice[1]}] (+{lastRound.aiGain})
                </div>
              )}
            </div>
          </div>

          {lastRound && (
            <p aria-live="polite" className="mt-3 rounded-xl border border-ink/10 bg-obsidian/45 p-3 text-xs text-ink">
              {lastRound.note}
              {round >= MAX_ROUNDS
                ? playerScore > aiScore
                  ? ' — پایان مسابقه: تو برنده شدی!'
                  : playerScore < aiScore
                    ? ' — پایان مسابقه: حریف پیش افتاد!'
                    : ' — پایان مسابقه: برابر!'
                : ''}
            </p>
          )}

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={playRound}
              disabled={round >= MAX_ROUNDS}
              className="flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-bold text-obsidian transition hover:brightness-110 disabled:opacity-50"
            >
              {round >= MAX_ROUNDS ? 'مسابقه تمام شد' : 'انداختن دو تاس'}
            </button>
            <button
              type="button"
              onClick={resetMatch}
              className="rounded-xl border border-ink/20 bg-surface/70 px-4 py-2.5 text-xs font-semibold text-ink hover:border-gold/40"
            >
              از نو
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-ink/10 pt-3 text-xs">
            <Link to="/games/nard" className="font-semibold text-turquoise hover:underline">
              میز کامل بازی نرد آنلاین سایت ←
            </Link>
            <Link to="/luminary/$slug" params={{ slug: 'bozorgmehr' }} className="font-semibold text-gold hover:underline">
              زندگینامهٔ بزرگمهر بختگان ←
            </Link>
          </div>
        </div>

        {/* Astronomical Symbolism */}
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
          {NARD_SYMBOLISM.map((item) => (
            <div key={item.id} className="rounded-2xl border border-gold/20 bg-surface/80 p-4">
              <div className="text-[11px] font-semibold text-turquoise">{item.countLabel}</div>
              <h3 className="mt-1 text-sm font-bold text-gold">{item.element}</h3>
              <p className="mt-1.5 text-xs leading-6 text-ink">{item.meaning}</p>
              <p className="mt-1 text-[11px] leading-5 text-ink-soft">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AncientGamesPage() {
  const [activeTab, setActiveTab] = useState<AncientGameTab>('58-holes')

  return (
    <div dir="rtl" className="min-h-screen pb-16">
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
        <header className="mb-7 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-medium text-gold">
              بازی‌های کهن ایران
            </span>
            <span className="rounded-full border border-turquoise/30 bg-turquoise/10 px-3 py-1 text-turquoise">
              ۳ تجربهٔ قابل بازی در مرورگر
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-4xl">
            بازی‌های کهن ایران در مرورگر
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
            از تختهٔ پنج‌هزارسالهٔ ۵۸ خانهٔ شهر سوخته و جیرفت تا منسوبات شترنج ساسانی («شاه مات») و
            رمزنگاری کیهانی نردِ بزرگمهر؛ هر سه را همین‌جا بازی کن و داستان تاریخی‌شان را بخوان.
          </p>

          {/* Game Mode Tabs */}
          <div role="tablist" aria-label="انتخاب بازی کهن" className="mt-6 flex flex-wrap gap-2">
            {(
              [
                ['58-holes', '۱. بازی ۵۸ خانهٔ شهر سوخته'],
                ['shatranj', '۲. معماهای شترنج ساسانی'],
                ['nard-lab', '۳. تاس و نجوم نرد ساسانی'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`rounded-2xl border px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === id
                    ? 'border-gold bg-gold text-obsidian'
                    : 'border-ink/15 bg-surface/70 text-ink-soft hover:border-gold/40 hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>

        {activeTab === '58-holes' && <Game58Holes />}
        {activeTab === 'shatranj' && <ShatranjPuzzlesSection />}
        {activeTab === 'nard-lab' && <NardLabSection />}

        {/* Scholarly Sources */}
        <footer className="mt-10 rounded-2xl border border-ink/10 bg-surface/65 p-5 text-xs leading-6 text-ink-soft">
          <h2 className="mb-2 text-sm font-bold text-ink">منابع پژوهشی و باستان‌شناسی</h2>
          <ul className="list-disc space-y-1 pr-4">
            {ANCIENT_GAMES_SOURCES.map((src) => (
              <li key={src}>{src}</li>
            ))}
          </ul>
        </footer>
      </section>
    </div>
  )
}
