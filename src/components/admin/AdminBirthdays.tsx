/* «آمار تولدها»: who entered a birthday, which days, from what. Visible only inside the admin layout after the
 * server-side gate; the server functions check the session again. */
import { useCallback, useEffect, useState, type CSSProperties } from 'react'
import { MONTHS } from '../../data/festivals/calendar'
import { adminBirthdayCsv, adminBirthdayReport } from '../../server/birthdayApi'
import type { AdminBirthdayRow, BirthdayCount, BirthdayReport } from '../../lib/birthday/types'
import { errorText, num, strings } from '../comments/strings'
import { fa } from '../../lib/format'
import { isShareMethod, type ShareMethod } from '../../lib/birthday/share'

const t = strings('fa')
const SOURCE: Record<string, string> = { web: 'سایت', telegram_miniapp: 'مینی‌اپ تلگرام' }
const DEVICE: Record<string, string> = { mobile: 'گوشی', tablet: 'تبلت', desktop: 'رایانه', unknown: 'نامعلوم' }
const CAL: Record<string, string> = { jalali: 'خورشیدی', gregorian: 'میلادی' }
const SHARE: Record<ShareMethod, string> = { web_share: 'هم‌رسانی دستگاه', copy: 'رونوشت پیوند', telegram: 'تلگرام', save: 'ذخیرهٔ تصویر' }
const BREAKDOWNS: { key: keyof BirthdayReport['breakdowns']; label: string; map?: Record<string, string> }[] = [
  { key: 'device', label: 'دستگاه', map: DEVICE },
  { key: 'os', label: 'سیستم‌عامل' },
  { key: 'browser', label: 'مرورگر' },
  { key: 'source', label: 'جای ورود', map: SOURCE },
  { key: 'country', label: 'کشور' },
  { key: 'calendar', label: 'گاه‌شماری', map: CAL },
  { key: 'language', label: 'زبان مرورگر' },
  { key: 'referrerHost', label: 'از کجا آمده' },
  { key: 'utmSource', label: 'utm_source' },
]

const faDate = (ts: number | null) => (ts == null ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' }).format(ts))
const dayLabel = (key: string | null) => {
  const m = key ? /^(\d{2})-(\d{2})$/.exec(key) : null
  return m ? `${fa(+m[2])} ${MONTHS[+m[1] - 1]}` : '—'
}

/** «۱۶ تیر ۱۳۷۰» from the row's 1370/04/16 (or 04/16 without a year) */
function jalaliLabel(j: string) {
  const m = /^(?:(\d+)\/)?(\d{2})\/(\d{2})$/.exec(j)
  return m ? `${fa(+m[3])} ${MONTHS[+m[2] - 1]}${m[1] ? ` ${fa(+m[1])}` : ''}` : j
}

export function AdminBirthdays() {
  const [data, setData] = useState<BirthdayReport | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (offset = 0) => {
    setBusy(true)
    try {
      const r = await adminBirthdayReport({ data: { offset } })
      if (!r.ok) { setError(errorText(t, 'fa', r)); return }
      setError(''); setData(r)
    } catch { setError(t.errors.network) } finally { setBusy(false) }
  }, [])
  useEffect(() => { void load(0) }, [load])

  async function csv() {
    const r = await adminBirthdayCsv()
    if (!r.ok) { setError(errorText(t, 'fa', r)); return }
    const url = URL.createObjectURL(new Blob(['\uFEFF', r.csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `birthday-lookups-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  const rec = data?.recent
  const maxMonth = data ? Math.max(1, ...data.byMonth) : 1
  const maxDay = data ? Math.max(1, ...data.byDay.map((d) => d.count)) : 1

  return (
    <div className="ih-admin-users ih-admin-bd">
      <div className="ih-admin-bd-head">
        <h1 className="ih-admin-title">آمار تولدها</h1>
        <button type="button" className="ih-c-btn" onClick={() => void csv()} disabled={!data?.totals.all}>دریافت CSV</button>
      </div>
      {error && <p className="ih-c-error" role="alert">{error}</p>}
      {data && (
        <>
          <ul className="ih-admin-stats ih-admin-stats-wide" aria-label="شمار جست‌وجوهای تولد">
            <Stat label="همه" value={data.totals.all} />
            <Stat label="بازدیدکنندهٔ یکتا" value={data.totals.visitors} />
            <Stat label="امروز" value={data.totals.today} />
            <Stat label="۷ روز" value={data.totals.last7d} />
            <Stat label="۳۰ روز" value={data.totals.last30d} />
            <Stat label="هم‌رسانی‌شده" value={data.totals.shared} />
            <Stat label="با سال" value={data.totals.withYear} />
            <Stat label="کاربر واردشده" value={data.totals.signedIn} />
          </ul>

          <section className="ih-admin-panel" aria-labelledby="bd-months-h">
            <h2 id="bd-months-h" className="ih-admin-h2">بر پایهٔ ماه تولد</h2>
            <ol className="ih-bd-bars" aria-label="شمار تولدها در هر ماه">
              {data.byMonth.map((c, i) => (
                <li key={i} style={{ '--h': `${(c / maxMonth) * 100}%` } as CSSProperties}>
                  <span className="ih-bd-bar-n">{num(c, 'fa')}</span>
                  <span className="ih-bd-bar" aria-hidden="true" />
                  <span className="ih-bd-bar-l">{MONTHS[i]}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="ih-admin-grid">
            <section className="ih-admin-panel" aria-labelledby="bd-top-h">
              <h2 id="bd-top-h" className="ih-admin-h2">پرتکرارترین زادروزها</h2>
              {data.topBirthdays.length ? (
                <ol className="ih-admin-rank">
                  {data.topBirthdays.map((b) => <li key={b.value}><a href={`/birthday/${b.value}`}>{dayLabel(b.value)}</a><b>{num(b.count, 'fa')}</b></li>)}
                </ol>
              ) : <p className="ih-c-muted">هنوز کسی زادروزی وارد نکرده است.</p>}
            </section>
            <section className="ih-admin-panel" aria-labelledby="bd-days-h">
              <h2 id="bd-days-h" className="ih-admin-h2">جست‌وجو در ۳۰ روز گذشته</h2>
              {data.byDay.length ? (
                <ol className="ih-admin-rank">
                  {[...data.byDay].reverse().map((d) => (
                    <li key={d.value}><span dir="ltr">{d.value}</span><span className="ih-admin-mini" style={{ '--w': `${(d.count / maxDay) * 100}%` } as CSSProperties} aria-hidden="true" /><b>{num(d.count, 'fa')}</b></li>
                  ))}
                </ol>
              ) : <p className="ih-c-muted">—</p>}
            </section>
          </div>

          <div className="ih-admin-grid ih-admin-grid-3">
            {BREAKDOWNS.map((b) => <Breakdown key={b.key} label={b.label} rows={data.breakdowns[b.key]} map={b.map} />)}
          </div>

          <section className="ih-admin-panel" aria-labelledby="bd-recent-h">
            <h2 id="bd-recent-h" className="ih-admin-h2">تازه‌ترین جست‌وجوها</h2>
            {rec && rec.items.length > 0 ? (
              <>
                <div className="ih-admin-table-wrap">
                  <table className="ih-admin-table">
                    <caption className="sr-only">تازه‌ترین جست‌وجوهای تولد</caption>
                    <thead><tr>
                      <th scope="col">زمان</th><th scope="col">زادروز</th><th scope="col">وارد شده</th><th scope="col">جا</th>
                      <th scope="col">دستگاه</th><th scope="col">مرورگر</th><th scope="col">کشور و زبان</th><th scope="col">صفحه و منطقهٔ زمانی</th>
                      <th scope="col">از کجا</th><th scope="col">هم‌رسانی</th><th scope="col">بازدیدکننده</th>
                    </tr></thead>
                    <tbody>{rec.items.map((r) => <Row key={r.id} r={r} />)}</tbody>
                  </table>
                </div>
                <div className="ih-admin-pager">
                  <p className="ih-c-small ih-c-muted">نمایش {num(rec.offset + 1, 'fa')} تا {num(rec.offset + rec.items.length, 'fa')} از {num(rec.total, 'fa')}</p>
                  <div className="ih-admin-pager-btns">
                    <button type="button" className="ih-c-btn" disabled={rec.offset === 0 || busy} onClick={() => void load(Math.max(0, rec.offset - rec.limit))}>قبلی</button>
                    <button type="button" className="ih-c-btn" disabled={rec.offset + rec.items.length >= rec.total || busy} onClick={() => void load(rec.offset + rec.limit)}>بعدی</button>
                  </div>
                </div>
              </>
            ) : <p className="ih-c-muted ih-admin-empty">هنوز کسی زادروزی وارد نکرده است.</p>}
          </section>
          <p className="ih-c-small ih-c-muted">نشانی IP نگه داشته نمی‌شود؛ فقط درهم‌سازی کلیددار آن و شناسهٔ بی‌نام مرورگر، برای شمردن بازدیدکنندگان یکتا.</p>
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return <li className="ih-admin-stat"><span className="ih-admin-stat-value">{num(value, 'fa')}</span><span className="ih-admin-stat-label">{label}</span></li>
}

function Breakdown({ label, rows, map }: { label: string; rows: BirthdayCount[]; map?: Record<string, string> }) {
  const total = rows.reduce((n, r) => n + r.count, 0) || 1
  return (
    <section className="ih-admin-panel" aria-label={label}>
      <h2 className="ih-admin-h2">{label}</h2>
      {rows.length ? (
        <ol className="ih-admin-rank">
          {rows.map((r) => (
            <li key={r.value ?? '∅'}>
              <span>{r.value == null ? 'نامعلوم' : map?.[r.value] ?? r.value}</span>
              <span className="ih-admin-mini" style={{ '--w': `${(r.count / total) * 100}%` } as CSSProperties} aria-hidden="true" />
              <b>{num(r.count, 'fa')}</b>
            </li>
          ))}
        </ol>
      ) : <p className="ih-c-muted">—</p>}
    </section>
  )
}

function Row({ r }: { r: AdminBirthdayRow }) {
  return (
    <tr>
      <td><time dateTime={new Date(r.createdAt).toISOString()}>{faDate(r.createdAt)}</time></td>
      <th scope="row">{jalaliLabel(r.jalali)}{r.birthTime && <><br /><small dir="ltr">⏱ {r.birthTime}{r.birthTz && r.birthTz !== 'Asia/Tehran' ? ` ${r.birthTz}` : ''}</small></>}<br /><small className="ih-c-muted" dir="ltr">{r.gregorian}</small></th>
      <td>{CAL[r.calendar] ?? r.calendar}{r.userId ? <><br /><small>کاربر #{fa(r.userId)}</small></> : null}</td>
      <td>{SOURCE[r.source] ?? r.source}{r.telegramUserId ? <><br /><small dir="ltr">tg:{r.telegramUserId}</small></> : null}</td>
      <td>{DEVICE[r.device] ?? r.device}<br /><small dir="ltr">{[r.os, r.osVersion].filter(Boolean).join(' ') || '—'}</small></td>
      <td dir="ltr">{[r.browser, r.browserVersion].filter(Boolean).join(' ') || '—'}</td>
      <td dir="ltr">{r.country ?? '—'}<br /><small>{r.clientLanguage ?? r.language?.split(',')[0] ?? '—'}</small></td>
      <td dir="ltr">{r.screen ?? '—'}<br /><small>{r.timeZone ?? (r.tzOffset != null ? `UTC${r.tzOffset >= 0 ? '+' : ''}${r.tzOffset / 60}` : '—')}</small></td>
      <td dir="ltr">{r.referrerHost ?? '—'}{r.utm ? <><br /><small>{r.utm}</small></> : null}</td>
      <td>{r.sharedAt ? (isShareMethod(r.shareMethod) ? SHARE[r.shareMethod] : r.shareMethod) : '—'}</td>
      <td dir="ltr"><code>{r.visitor ?? '—'}</code></td>
    </tr>
  )
}
