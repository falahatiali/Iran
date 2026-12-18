/* /admin/games: Rich analytics & match telemetry report for all games on iiraan.com.
 * Shows KPI summary cards, 7d/30d/all range switcher, daily plays & unique players SVG chart,
 * per-game comparison bar charts + sortable breakdown table with average duration & mini sparklines,
 * country & device breakdowns, recent matches/sessions feed, and an Arena deep-dive. */
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import type {
  AdminGameRow,
  AdminGamesRange,
  AdminGamesReport,
  AdminRecentPlay,
  GameEndReason,
  GameMode,
  GameOutcome,
} from '../../lib/games/catalog'
import { adminGamesReport } from '../../server/gameStatsApi'
import { BarList, Donut, PALETTE, Spark, Stat, TrendChart, n } from './charts'
import './charts.css'
import './adminGames.css'

const RANGES: { id: AdminGamesRange; label: string }[] = [
  { id: '7d', label: '۷ روز اخیر' },
  { id: '30d', label: '۳۰ روز اخیر' },
  { id: 'all', label: 'کل زمان' },
]

type SortKey = 'uniquePlayers' | 'totalPlays' | 'completionRate' | 'avgPlaysPerPlayer' | 'avgDurationMs' | 'lastPlayedAt'

const faDateTime = new Intl.DateTimeFormat('fa-IR', {
  timeZone: 'Asia/Tehran',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const faRegionNames = typeof Intl !== 'undefined' && 'DisplayNames' in Intl
  ? new Intl.DisplayNames(['fa'], { type: 'region' })
  : null

function countryNameFa(code: string): string {
  try {
    return faRegionNames?.of(code) ?? code
  } catch {
    return code
  }
}

function formatDurationFa(ms: number | null): string {
  if (ms == null || ms <= 0) return '—'
  const totalSec = Math.round(ms / 1000)
  if (totalSec < 60) return `${n(Math.max(1, totalSec))} ثانیه`
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  if (mins < 60) return secs > 0 ? `${n(mins)} دقیقه و ${n(secs)} ثانیه` : `${n(mins)} دقیقه`
  const hrs = Math.floor(mins / 60)
  const remMins = mins % 60
  return remMins > 0 ? `${n(hrs)} ساعت و ${n(remMins)} دقیقه` : `${n(hrs)} ساعت`
}

function formatModes(row: AdminGameRow): string {
  const parts: string[] = []
  if (row.modes.friend > 0) parts.push(`دوست ${n(row.modes.friend)}`)
  if (row.modes.random > 0) parts.push(`تصادفی ${n(row.modes.random)}`)
  if (row.modes.bot > 0) parts.push(`ربات ${n(row.modes.bot)}`)
  if (row.modes.solo > 0) parts.push(`تک‌نفره ${n(row.modes.solo)}`)
  if (row.modes.daily > 0) parts.push(`روزانه ${n(row.modes.daily)}`)
  if (row.modes.quiz > 0) parts.push(`آزمونک ${n(row.modes.quiz)}`)
  return parts.length ? parts.join(' · ') : '—'
}

const MODE_LABELS: Record<GameMode, string> = {
  friend: 'با دوست',
  random: 'حریف تصادفی',
  bot: 'با ربات',
  solo: 'تک‌نفره',
  daily: 'روزانه',
  quiz: 'آزمونک',
}

const OUTCOME_LABELS: Record<GameOutcome, string> = {
  win: 'برد',
  loss: 'باخت',
  draw: 'تساوی',
  completed: 'تکمیل',
  started: 'در جریان',
  abandoned: 'نیمه‌تمام',
}

const END_REASON_LABELS: Record<GameEndReason, string> = {
  win: 'برد عادی',
  bear: 'برد عادی',
  resign: 'تسلیم',
  timeout: 'اتمام زمان',
  idle: 'رهاشده',
  draw: 'تساوی',
  completed: 'پایان',
}

function outcomeTone(o: GameOutcome): 'ok' | 'warn' | 'bad' | undefined {
  if (o === 'win' || o === 'completed') return 'ok'
  if (o === 'draw' || o === 'started') return 'warn'
  if (o === 'loss' || o === 'abandoned') return 'bad'
  return undefined
}

function deviceLabelFa(d: AdminRecentPlay['deviceKind']): string {
  if (d === 'mobile') return 'موبایل'
  if (d === 'tablet') return 'تبلت'
  if (d === 'desktop') return 'دسکتاپ'
  return 'نامشخص'
}

function formatLastPlayed(ms: number | null): string {
  if (!ms) return 'هنوز بازی نشده'
  return faDateTime.format(new Date(ms))
}

export function AdminGames({ range = '30d' }: { range?: AdminGamesRange }) {
  const navigate = useNavigate()
  const [report, setReport] = useState<AdminGamesReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('uniquePlayers')
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc')

  useEffect(() => {
    let live = true
    setLoading(true)
    setError(null)
    void adminGamesReport({ data: { range } })
      .then((r) => {
        if (!live) return
        setLoading(false)
        if (r.ok) setReport(r.report)
        else setError(r.error === 'forbidden' ? 'دسترسی به گزارش بازی‌ها برای نقش شما باز نیست.' : 'بارگذاری گزارش بازی‌ها انجام نشد.')
      })
      .catch(() => {
        if (!live) return
        setLoading(false)
        setError('ارتباط با سرور برای دریافت گزارش بازی‌ها برقرار نشد.')
      })
    return () => { live = false }
  }, [range])

  const setRange = (next: AdminGamesRange) => {
    void navigate({ to: '/admin/games', search: next === '30d' ? {} : { range: next } })
  }

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))
    else { setSortBy(key); setSortDir('desc') }
  }

  const sortedGames = useMemo(() => {
    if (!report) return []
    const dir = sortDir === 'desc' ? -1 : 1
    return [...report.games].sort((a, b) => {
      const av = a[sortBy] ?? -1
      const bv = b[sortBy] ?? -1
      if (av !== bv) return (av > bv ? 1 : -1) * dir
      return b.totalPlays - a.totalPlays
    })
  }, [report, sortBy, sortDir])

  const sortArrow = (key: SortKey) => (sortBy === key ? (sortDir === 'desc' ? ' ↓' : ' ↑') : '')

  return (
    <div className="adm-page adm-games" dir="rtl">
      <header className="adm-section-head">
        <div>
          <h1 className="ih-admin-title">گزارش بازی‌ها</h1>
          <p className="adm-muted">آمار یکپارچهٔ بازیکنان یکتا، دست‌های بازی‌شده، میانگین مدت، جغرافیا، دستگاه و میزهای آنلاین.</p>
        </div>
        <div className="adm-range" role="group" aria-label="بازهٔ زمانی گزارش بازی‌ها">
          {RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              className="adm-range-btn"
              aria-pressed={range === r.id}
              onClick={() => setRange(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </header>

      {error && <p className="adm-note" role="alert">{error}</p>}
      {loading && !report && <p className="adm-note" aria-busy="true">در حال گردآوری آمار بازی‌ها…</p>}

      {report && (
        <>
          {/* 1. KPI Summary Cards */}
          <ul className="adm-stats adm-games-kpis">
            <Stat
              label="بازیکنان یکتا"
              value={report.kpis.uniquePlayers}
              was={report.kpis.prevUniquePlayers ?? undefined}
              spark={report.kpis.dailyPlayersSpark}
              tone={0}
              hint="هر بازیکن در چند دست بازی فقط یک بار شمرده می‌شود"
            />
            <Stat
              label="کل دست‌های بازی‌شده"
              value={report.kpis.totalPlays}
              was={report.kpis.prevTotalPlays ?? undefined}
              spark={report.kpis.dailyPlaysSpark}
              tone={1}
              hint="مجموع دست‌های آنلاین، تک‌نفره و روزانه"
            />
            <Stat
              label="نرخ تکمیل بازی"
              value={report.kpis.completionRate}
              text={`${n(report.kpis.completionRate)}٪`}
              tone={2}
              hint={`${n(report.kpis.completedPlays)} از ${n(report.kpis.totalPlays)} دست کامل شده · میانگین مدت: ${formatDurationFa(report.kpis.avgDurationMs)}`}
            />
            <Stat
              label="میزهای فعالِ همین الان"
              value={report.kpis.liveArenaTables}
              tone={3}
              hint={`${n(report.arena.liveTables.playing)} در حال بازی و ${n(report.arena.liveTables.waiting)} در انتظار حریف`}
            />
            <Stat
              label="رشد ۷ روزه"
              value={report.kpis.playsLast7d}
              text={
                report.kpis.growth7dPct != null
                  ? `${report.kpis.growth7dPct > 0 ? '+' : report.kpis.growth7dPct < 0 ? '−' : ''}${n(Math.abs(report.kpis.growth7dPct))}٪`
                  : report.kpis.playsLast7d > 0
                    ? `${n(report.kpis.playsLast7d)} دست تازه`
                    : 'بدون تغییر'
              }
              was={report.kpis.playsPrev7d}
              tone={5}
              hint={`۷ روز اخیر: ${n(report.kpis.playsLast7d)} دست · ۷ روز پیش از آن: ${n(report.kpis.playsPrev7d)} دست`}
            />
          </ul>

          {/* 2. Daily Trend SVG Chart */}
          <section className="adm-card" data-wide aria-labelledby="adm-games-trend-h">
            <div className="adm-card-head">
              <h2 id="adm-games-trend-h">روند روزانهٔ بازی‌ها و بازیکنان یکتا</h2>
              <span className="adm-muted adm-small">بر پایهٔ روزهای تقویم تهران</span>
            </div>
            <div className="adm-card-body">
              <TrendChart
                days={report.daily.days}
                label="روند روزانهٔ دست‌های بازی‌شده و بازیکنان یکتا"
                series={[
                  { label: 'دست‌های بازی‌شده', values: report.daily.plays, color: PALETTE[0], fill: true },
                  { label: 'بازیکنان یکتا', values: report.daily.uniquePlayers, color: PALETTE[1], fill: false },
                ]}
              />
            </div>
          </section>

          {/* 3. Per-Game Comparison Bar Charts */}
          <div className="adm-grid">
            <section className="adm-card" aria-labelledby="adm-games-bar-players">
              <div className="adm-card-head">
                <h2 id="adm-games-bar-players">مقایسهٔ بازیکنان یکتا در هر بازی</h2>
                <span className="adm-muted adm-small">مرتب از پرمخاطب‌ترین</span>
              </div>
              <div className="adm-card-body">
                <BarList
                  color={PALETTE[0]}
                  empty="در این بازه هنوز بازیکنی ثبت نشده است."
                  rows={[...report.games]
                    .sort((a, b) => b.uniquePlayers - a.uniquePlayers || b.totalPlays - a.totalPlays)
                    .map((g) => ({
                      label: g.name,
                      value: g.uniquePlayers,
                      sub: `${n(g.totalPlays)} دست · ${n(g.completionRate)}٪ تکمیل`,
                    }))}
                />
              </div>
            </section>

            <section className="adm-card" aria-labelledby="adm-games-bar-plays">
              <div className="adm-card-head">
                <h2 id="adm-games-bar-plays">مقایسهٔ کل دست‌های بازی‌شده</h2>
                <span className="adm-muted adm-small">میزان تکرار و درگیری</span>
              </div>
              <div className="adm-card-body">
                <BarList
                  color={PALETTE[1]}
                  empty="در این بازه هنوز دستی ثبت نشده است."
                  rows={[...report.games]
                    .sort((a, b) => b.totalPlays - a.totalPlays || b.uniquePlayers - a.uniquePlayers)
                    .map((g) => ({
                      label: g.name,
                      value: g.totalPlays,
                      sub: g.uniquePlayers > 0 ? `میانگین ${n(g.avgPlaysPerPlayer)} دست به ازای هر نفر` : 'بدون بازیکن',
                    }))}
                />
              </div>
            </section>
          </div>

          {/* 4. Detailed Sortable Per-Game Table */}
          <section className="adm-card" data-wide aria-labelledby="adm-games-table-h">
            <div className="adm-card-head">
              <h2 id="adm-games-table-h">جدول جزئیات هر بازی</h2>
              <span className="adm-muted adm-small">برای مرتب‌سازی روی عنوان ستون بزن</span>
            </div>
            <div className="adm-card-body">
              <div className="adm-table-wrap">
                <table className="adm-table adm-games-table">
                  <thead>
                    <tr>
                      <th>بازی</th>
                      <th>
                        <button type="button" className="adm-sort-btn" onClick={() => toggleSort('uniquePlayers')}>
                          بازیکنان یکتا{sortArrow('uniquePlayers')}
                        </button>
                      </th>
                      <th>
                        <button type="button" className="adm-sort-btn" onClick={() => toggleSort('totalPlays')}>
                          کل دست‌ها{sortArrow('totalPlays')}
                        </button>
                      </th>
                      <th>
                        <button type="button" className="adm-sort-btn" onClick={() => toggleSort('completionRate')}>
                          نرخ پایان{sortArrow('completionRate')}
                        </button>
                      </th>
                      <th>
                        <button type="button" className="adm-sort-btn" onClick={() => toggleSort('avgDurationMs')}>
                          میانگین مدت بازی{sortArrow('avgDurationMs')}
                        </button>
                      </th>
                      <th>تفکیک حالت‌ها</th>
                      <th>
                        <button type="button" className="adm-sort-btn" onClick={() => toggleSort('avgPlaysPerPlayer')}>
                          میانگین تکرار{sortArrow('avgPlaysPerPlayer')}
                        </button>
                      </th>
                      <th>
                        <button type="button" className="adm-sort-btn" onClick={() => toggleSort('lastPlayedAt')}>
                          آخرین بازی{sortArrow('lastPlayedAt')}
                        </button>
                      </th>
                      <th>روند</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedGames.map((g, idx) => (
                      <tr key={g.id}>
                        <td>
                          <a className="adm-link adm-game-name" href={g.href}>{g.name}</a>
                        </td>
                        <td><b>{n(g.uniquePlayers)}</b></td>
                        <td>{n(g.totalPlays)}</td>
                        <td>
                          <div className="adm-rate-cell">
                            <span>{n(g.completionRate)}٪</span>
                            <small className="adm-muted">({n(g.completedPlays)} دست)</small>
                          </div>
                        </td>
                        <td className="adm-small">{formatDurationFa(g.avgDurationMs)}</td>
                        <td className="adm-modes-cell">{formatModes(g)}</td>
                        <td>{g.uniquePlayers > 0 ? n(g.avgPlaysPerPlayer) : '—'}</td>
                        <td className="adm-muted adm-small">{formatLastPlayed(g.lastPlayedAt)}</td>
                        <td className="adm-spark-cell">
                          <Spark values={g.spark} color={PALETTE[idx % PALETTE.length]} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 5. Geography & Devices */}
          <div className="adm-grid">
            <section className="adm-card" aria-labelledby="adm-games-geo-h">
              <div className="adm-card-head">
                <h2 id="adm-games-geo-h">توزیع جغرافیایی بازیکنان</h2>
                <span className="adm-muted adm-small">بر پایهٔ کد کشور لبهٔ شبکه (بدون ذخیرهٔ نشانی آی‌پی)</span>
              </div>
              <div className="adm-card-body">
                <BarList
                  color={PALETTE[5]}
                  empty="هنوز دادهٔ کشوری در این بازه ثبت نشده است."
                  rows={report.countries.map((c) => ({
                    label: `${countryNameFa(c.code)} (${c.code})`,
                    value: c.plays,
                    sub: `${n(c.uniquePlayers)} بازیکن یکتا`,
                  }))}
                />
              </div>
            </section>

            <section className="adm-card adm-card-tight" aria-labelledby="adm-games-dev-h">
              <div className="adm-card-head">
                <h2 id="adm-games-dev-h">دستگاه بازیکنان (موبایل در برابر دسکتاپ)</h2>
              </div>
              <Donut
                label="توزیع دستگاه بازیکنان"
                center="دست"
                empty="هنوز دادهٔ دستگاه در این بازه ثبت نشده است."
                slices={[
                  { label: 'موبایل', value: report.devices.mobile, color: PALETTE[0] },
                  { label: 'دسکتاپ', value: report.devices.desktop, color: PALETTE[1] },
                  { label: 'تبلت', value: report.devices.tablet, color: PALETTE[2] },
                  { label: 'نامشخص', value: report.devices.unknown, color: PALETTE[7] },
                ]}
              />
            </section>
          </div>

          {/* 6. Recent Matches & Sessions Feed */}
          <section className="adm-card" data-wide aria-labelledby="adm-games-recent-h">
            <div className="adm-card-head">
              <h2 id="adm-games-recent-h">آخرین بازی‌ها</h2>
              <span className="adm-muted adm-small">{report.recent.length > 0 ? `نمایش ${n(report.recent.length)} نشست اخیر` : 'هنوز نشستی ثبت نشده'}</span>
            </div>
            <div className="adm-card-body">
              {report.recent.length === 0 ? (
                <p className="adm-muted adm-small">در این بازه هنوز بازی یا نشستی ثبت نشده است.</p>
              ) : (
                <div className="adm-table-wrap">
                  <table className="adm-table adm-recent-table">
                    <thead>
                      <tr>
                        <th>بازی</th>
                        <th>بازیکن در برابر حریف</th>
                        <th>حالت</th>
                        <th>نتیجه</th>
                        <th>مدت و جزئیات</th>
                        <th>مکان و دستگاه</th>
                        <th>زمان</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.recent.map((r) => {
                        const tone = outcomeTone(r.outcome)
                        const details: string[] = []
                        if (r.durationMs != null && r.durationMs > 0) details.push(formatDurationFa(r.durationMs))
                        if (r.movesCount != null) details.push(`${n(r.movesCount)} حرکت`)
                        if (r.score != null) details.push(`امتیاز ${n(r.score)}`)
                        const place = r.countryCode
                          ? (r.city ? `${countryNameFa(r.countryCode)}، ${r.city}` : countryNameFa(r.countryCode))
                          : 'نامشخص'
                        return (
                          <tr key={r.id}>
                            <td><b>{r.gameName}</b></td>
                            <td>
                              <span>{r.playerLabel}</span>
                              {r.opponentLabel && <span className="adm-vs"> در برابر {r.opponentLabel}</span>}
                            </td>
                            <td className="adm-small">{MODE_LABELS[r.mode]}</td>
                            <td>
                              <span
                                className="adm-flag"
                                data-ok={tone === 'ok' ? '' : undefined}
                                data-warn={tone === 'warn' ? '' : undefined}
                                data-bad={tone === 'bad' ? '' : undefined}
                              >
                                {OUTCOME_LABELS[r.outcome]}
                                {r.endReason && r.endReason !== 'completed' ? ` · ${END_REASON_LABELS[r.endReason]}` : ''}
                              </span>
                            </td>
                            <td className="adm-small adm-muted">{details.length ? details.join(' · ') : '—'}</td>
                            <td className="adm-small adm-muted">{place} · {deviceLabelFa(r.deviceKind)}</td>
                            <td className="adm-small adm-muted">{formatLastPlayed(r.createdAt)}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* 7. Arena Deep-Dive (Nard, Moshaereh, Dooz) */}
          <section className="adm-games-arena" aria-labelledby="adm-games-arena-h">
            <div className="adm-section-head">
              <div>
                <h2 className="adm-section-title" id="adm-games-arena-h">تحلیل عمیق میزهای آنلاین (آرنا)</h2>
                <p className="adm-muted adm-small">تخته‌نرد، مشاعرهٔ زنده و دوز دوازده‌سنگه: وضعیت لحظه‌ای میزها، نوع حریف، دلیل پایان و سطح ربات.</p>
              </div>
              <div className="adm-live-badges">
                <span className="adm-flag" data-ok={report.arena.liveTables.playing > 0 ? '' : undefined}>
                  در حال بازی: {n(report.arena.liveTables.playing)}
                </span>
                <span className="adm-flag" data-warn={report.arena.liveTables.waiting > 0 ? '' : undefined}>
                  در انتظار حریف: {n(report.arena.liveTables.waiting)}
                </span>
                <span className="adm-flag">
                  تخته‌نرد {n(report.arena.liveTables.byGame.nard)} · مشاعره {n(report.arena.liveTables.byGame.moshaereh)} · دوز {n(report.arena.liveTables.byGame.dooz)}
                </span>
              </div>
            </div>

            <div className="adm-donuts">
              <section className="adm-card adm-card-tight">
                <div className="adm-card-head"><h2>نوع حریف در میزهای آنلاین</h2></div>
                <Donut
                  label="توزیع نوع حریف در میزهای آنلاین"
                  center="میز"
                  empty="در این بازه میز آنلاینی ثبت نشده."
                  slices={[
                    { label: 'با دوست (لینک دعوت)', value: report.arena.modes.friend, color: PALETTE[0] },
                    { label: 'حریف تصادفی', value: report.arena.modes.random, color: PALETTE[1] },
                    { label: 'با ربات (آرنا)', value: report.arena.modes.bot, color: PALETTE[2] },
                  ]}
                />
              </section>

              <section className="adm-card adm-card-tight">
                <div className="adm-card-head"><h2>دلیل پایان میزها</h2></div>
                <Donut
                  label="توزیع دلیل پایان میزهای آنلاین"
                  center="پایان"
                  empty="در این بازه میزی پایان نیافته."
                  slices={[
                    { label: 'برد معمولی', value: report.arena.endReasons.normal, color: PALETTE[1] },
                    { label: 'تسلیم', value: report.arena.endReasons.resign, color: PALETTE[2] },
                    { label: 'اتمام زمان', value: report.arena.endReasons.timeout, color: PALETTE[6] },
                    { label: 'تساوی', value: report.arena.endReasons.draw, color: PALETTE[3] },
                    { label: 'نیمه‌تمام / بسته', value: report.arena.endReasons.abandoned, color: PALETTE[7] },
                  ]}
                />
              </section>

              <section className="adm-card">
                <div className="adm-card-head">
                  <h2>سطح رباتِ انتخاب‌شده</h2>
                  <span className="adm-muted adm-small">آنلاین و تک‌نفره</span>
                </div>
                <div className="adm-card-body">
                  <BarList
                    color={PALETTE[3]}
                    empty="هنوز بازی با ربات ثبت نشده."
                    rows={[
                      { label: 'سطح ۱ · تازه‌کار', value: report.arena.botLevels.level1 },
                      { label: 'سطح ۲ · میانه', value: report.arena.botLevels.level2 },
                      { label: 'سطح ۳ · استاد', value: report.arena.botLevels.level3 },
                    ]}
                  />
                </div>
              </section>
            </div>

            <section className="adm-card" data-wide>
              <div className="adm-card-head">
                <h2>خلاصهٔ میزهای آرنا به تفکیک بازی</h2>
              </div>
              <div className="adm-card-body">
                <div className="adm-table-wrap">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>بازی</th>
                        <th>کل میزها</th>
                        <th>فعال اکنون</th>
                        <th>تکمیل‌شده</th>
                        <th>با دوست</th>
                        <th>حریف تصادفی</th>
                        <th>با ربات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.arena.byGame.map((a) => (
                        <tr key={a.id}>
                          <td><b>{a.name}</b></td>
                          <td>{n(a.totalTables)}</td>
                          <td>{n(a.livePlaying + a.liveWaiting)} <small className="adm-muted">({n(a.livePlaying)} بازی · {n(a.liveWaiting)} انتظار)</small></td>
                          <td>{n(a.completedTables)}</td>
                          <td>{n(a.friendTables)}</td>
                          <td>{n(a.randomTables)}</td>
                          <td>{n(a.botTables)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </section>
        </>
      )}
    </div>
  )
}
