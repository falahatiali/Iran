/* «یادآوری‌ها»: how many readers subscribed to each reminder on each channel, and how many messages went out.
 * Counts only: the server never returns an address. Visible inside the admin layout; the server checks again. */
import { useEffect, useState } from 'react'
import { adminRetentionStats } from '../../server/retentionApi'
import type { RetentionStats } from '../../server/comments/storage/types'
import { errorText, num, strings } from '../comments/strings'

const t = strings('fa')
type Report = Extract<Awaited<ReturnType<typeof adminRetentionStats>>, { ok: true }>
const KIND = { birthday: 'یادآوری تولد', daily: 'امروز در تاریخ ایران', anniversary: 'یادآوری سالگردها' } as const
/** each reminder and the channels it can use («سالگردها» is email only: it belongs to a site account) */
const CHANNELS = { birthday: ['email', 'telegram'], daily: ['email', 'telegram'], anniversary: ['email'] } as const
const CHANNEL = { email: 'ایمیل', telegram: 'تلگرام' } as const

const subs = (s: RetentionStats, kind: keyof typeof KIND, channel: keyof typeof CHANNEL) =>
  s.subscriptions.find((x) => x.kind === kind && x.channel === channel)?.count ?? 0
const sent = (s: RetentionStats, kind: keyof typeof KIND) => s.sent.find((x) => x.kind === kind)?.count ?? 0

export function AdminRetention() {
  const [data, setData] = useState<Report | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    adminRetentionStats()
      .then((r) => { if (r.ok) setData(r); else setError(errorText(t, 'fa', r)) })
      .catch(() => setError(t.errors.network))
  }, [])
  const on = (b: boolean) => (b ? 'روشن' : 'خاموش')
  return (
    <div className="ih-admin-users ih-admin-bd">
      <h1 className="ih-admin-title">یادآوری‌ها</h1>
      {error && <p className="ih-c-error" role="alert">{error}</p>}
      {data && (
        <>
          <p className="ih-c-muted">ایمیل: {on(data.channels.email)} · تلگرام: {on(data.channels.telegram)} · فرستنده: {on(data.channels.scheduler)} (docs/retention.md)</p>
          <section className="ih-admin-panel" aria-labelledby="rt-subs-h">
            <h2 id="rt-subs-h" className="ih-admin-h2">مشترکان</h2>
            <ul className="ih-admin-stats ih-admin-stats-wide">
              {(['birthday', 'daily', 'anniversary'] as const).flatMap((k) => CHANNELS[k].map((c) => (
                <li key={`${k}-${c}`} className="ih-admin-stat"><span className="ih-admin-stat-value">{num(subs(data.month, k, c), 'fa')}</span><span className="ih-admin-stat-label">{KIND[k]} · {CHANNEL[c]}</span></li>
              )))}
            </ul>
          </section>
          <section className="ih-admin-panel" aria-labelledby="rt-sent-h">
            <h2 id="rt-sent-h" className="ih-admin-h2">پیام‌های فرستاده‌شده</h2>
            <ul className="ih-admin-stats ih-admin-stats-wide">
              {(['birthday', 'daily', 'anniversary'] as const).flatMap((k) => [
                <li key={`${k}-d`} className="ih-admin-stat"><span className="ih-admin-stat-value">{num(sent(data.day, k), 'fa')}</span><span className="ih-admin-stat-label">{KIND[k]} · ۲۴ ساعت</span></li>,
                <li key={`${k}-m`} className="ih-admin-stat"><span className="ih-admin-stat-value">{num(sent(data.month, k), 'fa')}</span><span className="ih-admin-stat-label">{KIND[k]} · ۳۰ روز</span></li>,
              ])}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
