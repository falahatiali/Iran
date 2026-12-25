/* «مخاطبان»: where the visitors are, on what machines, and how they reach the site; and «قدم‌ها»: the steps they
 * take inside each feature. Every list narrows the page when a row is pressed. Read-only, behind the gate. */
import { useNavigate } from '@tanstack/react-router'
import { FILTER_KEYS, NET_LABEL, NET_WHY, type AdminAudience as Audience, type AdminFeatures as Features, type AudienceFilter, type EventWire, type FeatureRow, type Net, type Slice } from '../../lib/audience'
import { featureLabel } from '../../lib/funnels'
import type { VisitRow } from '../../lib/journeyTypes'
import { adminAudience, adminFeatureEvents, adminFeatures, adminVisits } from '../../server/journeyApi'
import { read } from '../agora/api'
import { More, useInfinite } from '../account/bits'
import { timeAgo } from '../comments/strings'
import { countryName, DEVICE, EventTable, Failed, Kpi, n, Period, useReport, VisitTable, Waiting } from './AdminJourney'
import { Donut } from './charts'
import '../account/panel.css'
import './adminJourney.css'

type Key = (typeof FILTER_KEYS)[number]
const KEY_LABEL: Record<Key, string> = { country: 'کشور', city: 'شهر', device: 'دستگاه', os: 'سیستم‌عامل', browser: 'مرورگر', net: 'اتصال', lang: 'زبان', source: 'سرچشمه', campaign: 'کمپین', ip: 'نشانی اینترنتی', who: 'چه کسانی' }
let langNames: Intl.DisplayNames | null | undefined
const langName = (code: string) => {
  if (langNames === undefined) { try { langNames = new Intl.DisplayNames(['fa'], { type: 'language' }) } catch { langNames = null } }
  try { return langNames?.of(code) ?? code } catch { return code }
}
const show = (k: Key, v: string) => (k === 'country' ? countryName(v) : k === 'device' ? (DEVICE[v] ?? v) : k === 'net' ? (NET_LABEL[v as Net] ?? v) : k === 'lang' ? langName(v) : k === 'who' ? (v === 'readers' ? 'اعضا' : 'مهمان‌ها') : v)
const pick = (s: Record<string, unknown>): AudienceFilter => Object.fromEntries(FILTER_KEYS.flatMap((k) => (typeof s[k] === 'string' && s[k] ? [[k, s[k] as string]] : [])))

/** one list of values; pressing a row narrows the whole page to it */
function Slices({ title, hint, k, rows, on, set, empty }: { title: string; hint?: string; k: Key; rows: Slice[]; on?: string; set: (k: Key, v: string | undefined) => void; empty?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.visits))
  return (
    <section className="ih-admin-panel">
      <h2 className="ih-admin-h2">{title}</h2>
      {hint && <p className="ih-c-small ih-c-muted">{hint}</p>}
      {!rows.length ? <p className="ih-c-muted ih-c-small">{empty ?? 'داده‌ای نیست.'}</p> : (
        <ol className="ih-aj-slices">
          {rows.map((r) => (
            <li key={r.value}>
              <button type="button" aria-pressed={on === r.value} onClick={() => set(k, on === r.value ? undefined : r.value)} title={k === 'net' ? NET_WHY[r.value as Net] : 'فقط همین را نشان بده'}>
                <span className="ih-aj-share-label"><bdi>{show(k, r.value)}</bdi></span>
                <span className="ih-aj-share-num">{n(r.visits)} <small>{n(r.share)}٪{r.people > 0 ? ` · ${n(r.people)} عضو` : ''}</small></span>
                <span className="ih-aj-share-bar"><i style={{ inlineSize: `${(r.visits / max) * 100}%` }} /></span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export function AdminAudience({ search }: { search: Record<string, unknown> }) {
  const go = useNavigate()
  const filter = pick(search)
  const days = [1, 7, 30, 90, 365].includes(Number(search.days)) ? Number(search.days) : 30
  const key = JSON.stringify([days, filter])
  const nav = (next: AudienceFilter, d = days) => void go({ to: '/admin/audience', search: { ...next, days: d === 30 ? undefined : d }, replace: true })
  const set = (k: Key, v: string | undefined) => { const next = { ...filter }; if (v) next[k] = v; else delete next[k]; nav(next) }
  const a = useReport<Audience>(async () => { const r = await read(adminAudience, { days, filter }); return r.ok ? r.audience : null }, key)
  const visits = useInfinite<VisitRow, number>(async (before) => { const r = await read(adminVisits, { before, days, filter, facts: true }); return r.ok ? { items: r.items, next: r.next } : null }, key)
  const active = FILTER_KEYS.filter((k) => filter[k])
  const share = (list: Slice[], ...values: string[]) => list.filter((s) => values.includes(s.value)).reduce((x, s) => x + s.share, 0)
  return (
    <div className="ih-aj" data-testid="admin-audience">
      <div className="ih-aj-head"><h1 className="ih-admin-title">مخاطبان</h1><Period days={days} onChange={(d) => nav(filter, d)} /></div>
      <div className="ih-aj-tools">
        <div className="ih-p-seg" role="group" aria-label="چه کسانی">{([['', 'همه'], ['readers', 'اعضا'], ['guests', 'مهمان‌ها']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={(filter.who ?? '') === k} onClick={() => set('who', k || undefined)}>{l}</button>)}</div>
        {active.length > 0 && (
          <ul className="ih-aj-chips" aria-label="فیلترهای فعال">
            {active.map((k) => <li key={k}><button type="button" onClick={() => set(k, undefined)} aria-label={`برداشتن فیلتر ${KEY_LABEL[k]}`}><small>{KEY_LABEL[k]}</small><bdi>{show(k, filter[k]!)}</bdi><i aria-hidden="true">×</i></button></li>)}
            {active.length > 1 && <li><button type="button" className="ih-aj-chip-clear" onClick={() => nav({})}>برداشتن همه</button></li>}
          </ul>
        )}
      </div>
      {a === undefined ? <Waiting /> : a === null ? <Failed /> : (
        <>
          <ul className="ih-aj-kpis" aria-label="شمارهای این دوره">
            <Kpi label="نشست" value={a.totals.visits} />
            <Kpi label="خوانندهٔ عضو" value={a.totals.people} />
            <Kpi label="نشانی اینترنتی جدا" value={a.totals.ips} hint="هر نشانی کمابیش یک خانه، یک گوشی یا یک وی‌پی‌ان است" />
            <Kpi label="شهر" value={a.totals.cities} /><Kpi label="کشور" value={a.totals.countries} />
            <Kpi label="از ایران، با و بی وی‌پی‌ان" value={share(a.net, 'iran', 'iran_vpn')} text={`${n(share(a.net, 'iran', 'iran_vpn'))}٪`} hint="ایران بدون وی‌پی‌ان به‌اضافهٔ کسانی که احتمالاً از ایران با وی‌پی‌ان آمده‌اند" />
          </ul>
          {!a.hasCities && a.totals.visits > 0 && (
            <p className="ih-j-note">هنوز شهری ثبت نشده است. شهر را Cloudflare به سایت می‌دهد و باید یک بار در پنل Cloudflare روشن شود: Rules، سپس Transform Rules، سپس Managed Transforms، گزینهٔ «Add visitor location headers». کشور بدون این هم ثبت می‌شود.</p>
          )}
          <div className="adm-donuts" aria-label="سهم‌ها در یک نگاه">
            {([['سهم اتصال‌ها', 'net', a.net], ['سهم دستگاه‌ها', 'device', a.devices], ['سهم سیستم‌عامل‌ها', 'os', a.os], ['سهم کشورها', 'country', a.countries]] as const).map(([title, k, rows]) => (
              <section key={k} className="adm-card adm-card-tight" aria-label={title}>
                <header className="adm-card-head"><p className="adm-card-title">{title}</p></header>
                <Donut label={title} center="نشست" slices={[...rows.slice(0, 5).map((r) => ({ label: show(k, r.value), value: r.visits })), ...(rows.length > 5 ? [{ label: 'دیگر', value: rows.slice(5).reduce((x, r) => x + r.visits, 0) }] : [])]} />
              </section>
            ))}
          </div>
          <div className="ih-aj-grid2">
            <Slices title="اتصال: ایران، وی‌پی‌ان یا خارج" hint="حدس است، نه واقعیت: کشور نشانی اینترنتی با ساعت دستگاه مقایسه می‌شود. ایرانیِ پشت وی‌پی‌ان نشانی خارجی دارد ولی ساعتش روی وقت تهران است." k="net" rows={a.net} on={filter.net} set={set} />
            <Slices title="شهرها" hint="شهرِ نشانی اینترنتی. برای کسی که وی‌پی‌ان دارد، شهرِ سرور وی‌پی‌ان است." k="city" rows={a.cities} on={filter.city} set={set} empty="شهری ثبت نشده." />
            <Slices title="کشورها" k="country" rows={a.countries} on={filter.country} set={set} />
            <Slices title="دستگاه" k="device" rows={a.devices} on={filter.device} set={set} />
            <Slices title="سیستم‌عامل" k="os" rows={a.os} on={filter.os} set={set} />
            <Slices title="مرورگر" k="browser" rows={a.browsers} on={filter.browser} set={set} />
            <Slices title="از کجا آمدند" hint="برچسب utm_source پیوند، یا سایتی که از آن آمده‌اند." k="source" rows={a.sources} on={filter.source} set={set} empty="همه مستقیم آمده‌اند." />
            <Slices title="کمپین‌ها" hint="برچسب utm_campaign در پیوند تبلیغ." k="campaign" rows={a.campaigns} on={filter.campaign} set={set} empty="هنوز پیوندی با برچسب کمپین باز نشده." />
            <Slices title="زبان مرورگر" k="lang" rows={a.langs} on={filter.lang} set={set} />
          </div>
          <section className="ih-admin-panel">
            <h2 className="ih-admin-h2">بازدیدهای این گروه <small>(تازه‌ترین در بالا)</small></h2>
            {visits.state === 'loading' ? <Waiting /> : <><VisitTable rows={visits.items} /><More list={visits} /></>}
          </section>
          <p className="ih-c-small ih-c-muted">کسانی که «ردیابی نکن» را روشن کرده‌اند یا آمار را نپذیرفته‌اند در این گزارش نیستند. بازدیدهای پیش از راه‌اندازی این برگه هم شهر و دستگاه ندارند.</p>
        </>
      )}
    </div>
  )
}

/* ---------- /admin/features ---------- */

function Funnel({ f, on, pickFeature }: { f: FeatureRow; on: boolean; pickFeature: (id: string | undefined) => void }) {
  const max = Math.max(1, ...f.steps.map((s) => s.visits))
  const road = f.steps.some((s) => s.main)
  return (
    <section className="ih-admin-panel" data-on={on ? '' : undefined}>
      <h2 className="ih-admin-h2">{f.label} <small dir="ltr">{f.feature}</small></h2>
      <p className="ih-c-small ih-c-muted">
        {n(f.visits)} نشست · {n(f.people)} عضو · {n(f.events)} قدم · آخرین {timeAgo(f.lastAt, 'fa')}
        {f.conversion != null ? <> · <strong data-testid="funnel-conversion">{n(f.conversion)}٪ تا پایان راه</strong></> : null}
      </p>
      <ol className="ih-aj-funnel">
        {f.steps.map((s, i) => (
          <li key={s.step} data-side={s.main ? undefined : ''} data-first-side={!s.main && road && f.steps[i - 1]?.main ? '' : undefined}>
            <span className="ih-aj-step">{s.label ? <>{s.label} <bdi dir="ltr">{s.step}</bdi></> : <bdi dir="ltr">{s.step}</bdi>}</span>
            <span className="ih-aj-share-num">{n(s.visits)} <small>
              نشست{s.fromPrev != null ? ` · ${n(s.fromPrev)}٪ از قدم پیش · ${n(s.fromFirst ?? 0)}٪ از آغاز` : ''} · {n(s.events)} بار{s.people ? ` · ${n(s.people)} عضو` : ''}
              {s.fromPrev != null && s.fromPrev < 100 ? <em className="ih-aj-drop"> · ریزش {n(100 - s.fromPrev)}٪</em> : null}
            </small></span>
            <span className="ih-aj-share-bar"><i style={{ inlineSize: `${(s.visits / max) * 100}%` }} /></span>
          </li>
        ))}
      </ol>
      <p className="ih-aj-more"><button type="button" className="ih-c-link" onClick={() => pickFeature(on ? undefined : f.feature)}>{on ? 'نمایش قدم‌های همهٔ فیچرها' : 'فقط قدم‌های همین فیچر ←'}</button></p>
    </section>
  )
}

export function AdminFeatures({ feature, days: d0 }: { feature?: string; days?: number }) {
  const go = useNavigate()
  const days = d0 ?? 30
  const nav = (f: string | undefined, d = days) => void go({ to: '/admin/features', search: { f, days: d === 30 ? undefined : d }, replace: true })
  const r = useReport<Features>(async () => { const x = await read(adminFeatures, { days }); return x.ok ? x.report : null }, String(days))
  const events = useInfinite<EventWire, number>(async (before) => { const x = await read(adminFeatureEvents, { feature, before }); return x.ok ? { items: x.items, next: x.next } : null }, feature ?? '')
  return (
    <div className="ih-aj" data-testid="admin-features">
      <div className="ih-aj-head"><h1 className="ih-admin-title">قدم‌ها در فیچرها</h1><Period days={days} onChange={(d) => nav(feature, d)} /></div>
      <p className="ih-c-small ih-c-muted">هر فیچر راهی دارد که از پیش چیده شده است: قدم‌های راه به ترتیب می‌آیند، هر قدم می‌گوید از قدم پیش چند درصد به آن رسیده‌اند و چند درصد ریخته‌اند. قدم‌های بیرون از راه (درهای کناری، خطاها) زیر خط می‌آیند. شمارش بر پایهٔ نشست است، نه تعداد دفعات.</p>
      {r === undefined ? <Waiting /> : r === null ? <Failed /> : !r.features.length ? <p className="ih-c-muted">در این بازه قدمی ثبت نشده است.</p> : (
        <div className="ih-aj-grid2">{r.features.map((f) => <Funnel key={f.feature} f={f} on={feature === f.feature} pickFeature={(id) => nav(id)} />)}</div>
      )}
      <section className="ih-admin-panel">
        <h2 className="ih-admin-h2">تازه‌ترین قدم‌ها{feature ? <> در <bdi>{featureLabel(feature)}</bdi></> : ''}</h2>
        {events.state === 'loading' ? <Waiting /> : <><EventTable rows={events.items} withVisit /><More list={events} /></>}
      </section>
    </div>
  )
}
