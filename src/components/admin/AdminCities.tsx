/* «درخواست‌های شهرها»: which city digs people open, and which searches find no city. Anonymous: no IP, no user. */
import { useEffect, useState } from 'react'
import { adminCityReport } from '../../server/cityRequestsApi'
import type { CityReport } from '../../server/cities/requests'
import { fa } from '../../lib/format'

const faDate = (ts: number | null) => (ts == null ? '—' : new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(ts))

export function AdminCities() {
  const [report, setReport] = useState<CityReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    adminCityReport().then((r) => { if (r.ok) setReport(r); else setError(r.error === 'unauthorized' || r.error === 'forbidden' ? 'دسترسی نداری.' : 'گزارش بارگیری نشد.') }, () => setError('گزارش بارگیری نشد.'))
  }, [])
  if (error) return <p role="alert">{error}</p>
  if (!report) return <p>در حال بارگیری…</p>
  return (
    <section className="admin-cities" data-testid="admin-cities">
      <h1>درخواست‌های شهرها</h1>
      <p>هر بار که کسی صفحهٔ کاوش یک شهر را باز کند، یا در جست‌وجوی «زادگاه من» نامی بنویسد که پیدا نشود، اینجا شمرده می‌شود. هیچ نشانی IP یا شناسهٔ کاربری ذخیره نمی‌شود.</p>
      <ul className="admin-cities-totals">
        <li><b>{fa(report.totals.views)}</b><span>بازدید شهرها</span></li>
        <li><b>{fa(report.totals.unmatched)}</b><span>جست‌وجوی بی‌نتیجه</span></li>
        <li><b>{fa(report.today.views)}</b><span>بازدید امروز</span></li>
        <li><b>{fa(report.today.unmatched)}</b><span>بی‌نتیجهٔ امروز</span></li>
      </ul>
      <h2>شهرهای پربازدید</h2>
      {report.topCities.length === 0 ? <p>هنوز بازدیدی ثبت نشده.</p> : (
        <table><thead><tr><th>شهر</th><th>بازدید</th><th>آخرین بازدید</th></tr></thead>
          <tbody>{report.topCities.map((c) => <tr key={c.slug}><td><a href={`/city/${c.slug}`}>{c.name}</a></td><td>{fa(c.count)}</td><td>{faDate(c.lastAt)}</td></tr>)}</tbody></table>
      )}
      <h2>جست‌وجوهایی که شهری پیدا نکردند</h2>
      {report.topUnmatched.length === 0 ? <p>هنوز جست‌وجوی بی‌نتیجه‌ای ثبت نشده.</p> : (
        <table><thead><tr><th>نوشتهٔ کاربر</th><th>بار</th><th>آخرین بار</th></tr></thead>
          <tbody>{report.topUnmatched.map((u) => <tr key={u.query}><td>{u.query}</td><td>{fa(u.count)}</td><td>{faDate(u.lastAt)}</td></tr>)}</tbody></table>
      )}
      <h2>آخرین درخواست‌ها</h2>
      {report.recent.length === 0 ? <p>—</p> : (
        <table><thead><tr><th>زمان</th><th>گونه</th><th>شهر یا نوشته</th></tr></thead>
          <tbody>{report.recent.map((r) => <tr key={r.id}><td>{faDate(r.createdAt)}</td><td>{r.kind === 'view' ? 'بازدید' : 'بی‌نتیجه'}</td><td>{r.kind === 'view' ? (r.name ?? r.citySlug) : r.query}</td></tr>)}</tbody></table>
      )}
    </section>
  )
}
