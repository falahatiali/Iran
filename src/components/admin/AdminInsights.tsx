/* The dashboard's people, team and system: sign-ups over time, how many confirmed, the team by role, the review
 * queue, the weight of each table and the latest changes made in the panel. Each part shows only with its right. */
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { AdminInsights as Insights } from '../../lib/adminTypes'
import { ROLE_LABEL, STAFF_ROLES } from '../../lib/staff'
import { adminInsights } from '../../server/adminApi'
import { read } from '../agora/api'
import { AuditList, Card, bytes, useStaff } from './adminUi'
import { BarList, Donut, Meter, PALETTE, Stat, TrendChart, n, pct } from './charts'
import { Failed, useReport, Waiting } from './AdminJourney'
import './adminPanel.css'

const PERIODS: [number, string][] = [[7, '۷ روز'], [30, '۳۰ روز'], [90, '۹۰ روز'], [365, 'یک سال']]
const ROLE_COLOR = { super_admin: '#f0b429', admin: '#4c8dff', moderator: '#2fb380', editor: '#a78bfa' } as const

export function AdminInsights() {
  const [days, setDays] = useState(30)
  const { can } = useStaff()
  const i = useReport<Insights>(async () => { const r = await read(adminInsights, { days }); return r.ok ? r : null }, String(days))
  if (!can('analytics.view')) return null
  const cumulative = (() => {
    if (!i) return []
    let run = i.totals.users - i.signups.reduce((a, d) => a + d.signups, 0)
    return i.signups.map((d) => (run += d.signups))
  })()
  return (
    <div className="adm-insights" data-testid="admin-insights">
      <div className="adm-section-head">
        <div>
          <h2 className="adm-section-title">مردم، تیم و سامانه</h2>
          <p className="adm-muted">رشد اعضا، تیم پنل، صف بررسی و وزن پایگاه داده.</p>
        </div>
        <div className="ih-p-seg" role="group" aria-label="بازهٔ رشد اعضا">
          {PERIODS.map(([d, l]) => <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>{l}</button>)}
        </div>
      </div>
      {i === undefined ? <Waiting /> : i === null ? <Failed /> : (
        <>
          <ul className="adm-stats" aria-label="شمار اعضا">
            <Stat label="همهٔ اعضا" value={i.totals.users} spark={cumulative} tone={0} />
            <Stat label="عضو تازه در این دوره" value={i.totals.period} was={i.totals.previous} spark={i.signups.map((d) => d.signups)} tone={1} />
            <Stat label="ایمیل تأییدشده" value={i.totals.verified} text={`${n(pct(i.totals.verified, i.totals.users))}٪`} hint={`${n(i.totals.verified)} از ${n(i.totals.users)}`} tone={2} />
            <Stat label="مسدود" value={i.totals.blocked} tone={4} />
            <Stat label="اعضای تیم پنل" value={i.totals.staff} tone={3} />
          </ul>
          <div className="adm-grid">
            <Card title="روند عضویت" wide action={<span className="adm-muted adm-small">{n(i.days)} روز اخیر، به وقت تهران</span>}>
              <TrendChart
                label="عضو تازه و تأییدشده در هر روز"
                days={i.signups.map((d) => d.day)}
                series={[
                  { label: 'عضو تازه', values: i.signups.map((d) => d.signups), color: PALETTE[0] },
                  { label: 'ایمیل تأییدشده', values: i.signups.map((d) => d.verified), color: PALETTE[1], fill: false },
                ]}
                empty="در این دوره کسی عضو نشده است."
              />
            </Card>
            <Card title="تیم پنل" action={<Link to="/admin/roles" className="adm-link">نقش‌ها و دسترسی‌ها ←</Link>}>
              <Donut
                label="اعضای تیم به تفکیک نقش" center="عضو تیم"
                slices={STAFF_ROLES.map((r) => ({ label: ROLE_LABEL[r], value: i.roles[r], color: ROLE_COLOR[r] }))}
                empty="هنوز کسی در تیم نیست."
              />
            </Card>
            <Card title="وضعیت حساب‌ها">
              <Meter
                label="وضعیت حساب‌ها"
                parts={[
                  { label: 'تأییدشده', value: Math.max(0, i.totals.verified - i.totals.blocked), color: PALETTE[1] },
                  { label: 'در انتظار تأیید ایمیل', value: Math.max(0, i.totals.users - i.totals.verified), color: PALETTE[2] },
                  { label: 'مسدود', value: i.totals.blocked, color: PALETTE[4] },
                ]}
              />
              <p className="adm-muted adm-small">حسابی که ایمیلش را تأیید نکرده، هنوز نمی‌تواند نظر بگذارد.</p>
            </Card>
            {i.queue && (
              <Card title="صف بررسی نظرها" action={<Link to="/admin/comments" className="adm-link">رفتن به صف ←</Link>}>
                <div className="adm-queue-figure"><b>{n(i.queue.pending)}</b><span>نظر در انتظار</span></div>
                <Meter
                  label="نظرها بر پایهٔ وضعیت"
                  parts={[
                    { label: 'در انتظار', value: i.queue.pending, color: PALETTE[2] },
                    { label: 'پذیرفته', value: i.queue.approved, color: PALETTE[1] },
                    { label: 'ردشده', value: i.queue.rejected, color: PALETTE[4] },
                  ]}
                />
              </Card>
            )}
            {i.tables && (
              <Card title="وزن جدول‌های پایگاه داده" action={<span className="adm-muted adm-small">پایگاه دادهٔ خوانندگان</span>}>
                <BarList
                  rows={i.tables.slice(0, 10).map((t) => ({ label: t.name, value: t.bytes ?? t.rows, sub: t.bytes != null ? `${n(t.rows)} ردیف` : 'ردیف' }))}
                  format={(v) => (i.tables!.some((t) => t.bytes != null) ? bytes(v) : n(v))}
                  color={PALETTE[5]}
                />
              </Card>
            )}
            {i.audit && (
              <Card title="تازه‌ترین تغییرها در پنل" action={<Link to="/admin/roles" hash="audit" className="adm-link">همهٔ رویدادها ←</Link>}>
                <AuditList rows={i.audit} />
              </Card>
            )}
          </div>
        </>
      )}
    </div>
  )
}
