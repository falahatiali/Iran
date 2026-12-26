/* «سلامت سامانه»: the state of the site in a few plain cards, each green, yellow or red with one sentence on what it
 * means and what to do. The numbers come from the site itself, so the page opens when OpenObserve is down. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { HealthCard, HealthPayload, HealthRange, HealthStatus, PageRow } from '../../lib/healthTypes'
import { adminHealth } from '../../server/healthApi'
import { read } from '../agora/api'
import { Card, faDate } from './adminUi'
import { BarList, PALETTE, n } from './charts'
import { TimeChart } from './HealthCharts'
import './adminHealth.css'

const REFRESH_MS = 30_000
const LABEL: Record<HealthStatus, string> = { ok: 'خوب', warn: 'نیاز به توجه', bad: 'مشکل', info: 'اطلاع' }
const SYMBOL: Record<HealthStatus, string> = { ok: '✓', warn: '!', bad: '✕', info: 'i' }

function uptime(sec: number): string {
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60)
  return d ? `${n(d)} روز و ${n(h)} ساعت` : h ? `${n(h)} ساعت و ${n(m)} دقیقه` : `${n(m)} دقیقه`
}

function Pill({ s }: { s: HealthStatus }) {
  return <span className="adm-h-pill" data-s={s}><i aria-hidden="true">{SYMBOL[s]}</i>{LABEL[s]}</span>
}

function StatusCard({ c }: { c: HealthCard }) {
  return (
    <section className="adm-h-card" data-s={c.status} data-testid={`health-${c.id}`} aria-label={c.title}>
      <header><h2>{c.title}</h2><Pill s={c.status} /></header>
      <p className="adm-h-value">{c.value}</p>
      <p className="adm-h-meaning">{c.meaning}</p>
      {c.action && <p className="adm-h-action"><b>چه کنم؟ </b><bdi>{c.action}</bdi></p>}
    </section>
  )
}

const RANGES: [HealthRange, string][] = [['hour', 'ساعت گذشته'], ['day', 'شبانه‌روز گذشته'], ['week', 'هفتهٔ گذشته']]
const STEP: Record<HealthRange, string> = { hour: 'در هر دقیقه', day: 'در هر ۵ دقیقه', week: 'در هر ساعت' }
const ms = (v: number) => `${n(Math.round(v))} میلی‌ثانیه`
const mb = (v: number) => `${n(Math.round(v))} مگابایت`
const gb = (v: number) => `${n(Math.round(v * 10) / 10)} گیگابایت`
const dayTime = (t: number) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Tehran' }).format(t)

function Pages({ rows, empty, show }: { rows: PageRow[]; empty: string; show: (r: PageRow) => { value: number; sub: string } }) {
  return <BarList rows={rows.map((r) => ({ label: r.route, ...show(r) }))} format={(v) => String(n(v))} empty={empty} />
}

export function AdminHealth() {
  const [range, setRange] = useState<HealthRange>('hour')
  const [data, setData] = useState<HealthPayload | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)
  const load = useCallback(async (r: HealthRange) => {
    setBusy(true)
    const res = await read(adminHealth, { range: r })
    if (!alive.current) return
    setData((prev) => (res.ok ? res : prev ?? null))
    setBusy(false)
  }, [])
  useEffect(() => {
    alive.current = true
    void load(range)
    const t = setInterval(() => { if (document.visibilityState === 'visible') void load(range) }, REFRESH_MS)
    return () => { alive.current = false; clearInterval(t) }
  }, [load, range])

  const report = data?.report
  const h = data?.history ?? null
  const times = h?.points.map((p) => p.t) ?? []
  const col = <K extends keyof NonNullable<typeof h>['points'][number]>(k: K) => (h?.points.map((p) => p[k] as number | null) ?? [])
  return (
    <div className="adm-health" data-testid="admin-health">
      <div className="adm-section-head">
        <div>
          <h1 className="ih-admin-title">سلامت سامانه</h1>
          <p className="adm-muted">وضع سایت در چند کارت ساده و نمودارهایش. هر نیم دقیقه خودش تازه می‌شود.</p>
        </div>
        <button type="button" className="adm-h-refresh" onClick={() => void load(range)} disabled={busy}>{busy ? 'در حال خواندن…' : 'تازه‌سازی'}</button>
      </div>

      {data === undefined ? <div className="ih-p-skeleton ih-aj-wait" aria-busy="true" /> : data === null || !report ? (
        <p className="ih-c-error" role="alert">گزارش نیامد. اگر این صفحه باز نمی‌شود، خود سایت یا سرور مشکل دارد: روی سرور <bdi>docker ps</bdi> را ببینید.</p>
      ) : (
        <>
          <div className="adm-h-banner" data-s={report.overall} role="status" data-testid="health-headline">
            <i aria-hidden="true">{SYMBOL[report.overall]}</i>
            <div><b>{report.headline}</b><small>سایت {uptime(report.uptimeSec)} است که روشن است · آخرین خواندن: {faDate(report.at)}</small></div>
          </div>
          <div className="adm-h-grid">{report.cards.map((c) => <StatusCard key={c.id} c={c} />)}</div>

          <div className="adm-section-head adm-h-charts-head">
            <div>
              <h2 className="adm-section-title">نمودارها</h2>
              <p className="adm-muted">هر نمودار یک سؤال را جواب می‌دهد. نشانگر را روی آن ببرید تا عدد دقیق را ببینید.</p>
            </div>
            <div className="ih-p-seg" role="group" aria-label="بازهٔ زمانی نمودارها">
              {RANGES.map(([r, l]) => <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>{l}</button>)}
            </div>
          </div>
          {h === null ? <p className="ih-c-error" role="alert">تاریخچه خوانده نشد. کارت‌های بالا درست‌اند.</p> : (
            <>
              {h.since == null || h.since > h.from + h.step ? (
                <p className="adm-h-note" role="note" data-testid="health-since">
                  {h.since == null ? 'ثبت تاریخچه تازه شروع شده؛ تا چند دقیقهٔ دیگر نمودارها پر می‌شوند.' : `تاریخچه از ${dayTime(h.since)} ثبت شده؛ پیش از آن داده‌ای نداریم و نمودار آنجا خالی است.`}
                  {' '}تاریخچه هر دقیقه در پایگاه ذخیره و هشت روز نگه داشته می‌شود.
                </p>
              ) : null}
              <div className="adm-h-charts">
                <TimeChart title="بازدید و درخواست‌ها" hint={`تعداد درخواست‌هایی که سایت جواب داد، ${STEP[range]}. بالا رفتن یعنی شلوغ‌تر.`} times={times} step={h.step} kind="line"
                  lines={[{ label: 'درخواست', values: col('requests'), color: PALETTE[0], fill: true }]} format={(v) => n(Math.round(v))} />
                <TimeChart title="زمان پاسخ" hint="هرچه پایین‌تر بهتر. «بیشتر خواننده‌ها» یعنی ۹۵٪ درخواست‌ها از این سریع‌تر بودند." times={times} step={h.step}
                  lines={[{ label: 'میانگین', values: col('avgMs'), color: PALETTE[1] }, { label: 'بیشتر خواننده‌ها', values: col('p95Ms'), color: PALETTE[2] }]} format={ms} />
                <TimeChart title="خطاهای سرور" hint="هر ستون یعنی صفحه‌ای که خواننده به‌جای محتوا خطا دید. بهترین حالت: هیچ ستونی نباشد." times={times} step={h.step} kind="bars"
                  lines={[{ label: 'خطا', values: col('errors'), color: '#ef6a6a' }]} format={(v) => n(Math.round(v))} empty="در این بازه خطایی نبوده یا داده‌ای نداریم." />
                <TimeChart title="حافظهٔ سایت" hint="هرچه به خط سقف نزدیک شود خطرناک‌تر است؛ سایت در سقف خودش را دوباره راه می‌اندازد." times={times} step={h.step}
                  lines={[{ label: 'حافظهٔ مصرفی', values: col('rssMb'), color: PALETTE[3], fill: true }]} limit={{ value: Math.round(h.memoryLimit / 1024 ** 2), label: 'سقف' }} format={mb} />
                <TimeChart title="فضای آزاد دیسک" hint="اگر این عدد پایین برود، پایگاه و پشتیبان‌ها جا برای نوشتن نمی‌یابند." times={times} step={h.step}
                  lines={[{ label: 'فضای آزاد', values: col('diskFreeGb'), color: PALETTE[5], fill: true }]} format={gb} />
                <TimeChart title="اتصال‌های پایگاه" hint="چند اتصال به پستگرس باز است. نزدیک شدن به سقف یعنی پایگاه شلوغ است." times={times} step={h.step}
                  lines={[{ label: 'اتصال باز', values: col('pgConn'), color: PALETTE[0] }]} limit={h.points.some((p) => p.pgMax) ? { value: Math.max(...h.points.map((p) => p.pgMax ?? 0)), label: 'سقف' } : undefined} format={(v) => n(Math.round(v))} empty="پایگاه کاربران پستگرس نیست یا هنوز داده‌ای نداریم." />
                <TimeChart title="حجم پایگاه کاربران" hint="رشد آهسته و پیوسته طبیعی است؛ جهش ناگهانی را بررسی کنید." times={times} step={h.step}
                  lines={[{ label: 'حجم', values: col('pgSizeMb'), color: PALETTE[4], fill: true }]} format={mb} empty="پایگاه کاربران پستگرس نیست یا هنوز داده‌ای نداریم." />
              </div>
            </>
          )}

          <div className="adm-grid adm-h-below">
            <Card title="کندترین بخش‌های سایت" action={<span className="adm-muted adm-small">ساعت گذشته</span>}>
              <p className="adm-muted adm-small">میانگین زمان جواب هر گروه صفحه، بر حسب میلی‌ثانیه. «/king/:x» یعنی همهٔ صفحه‌های پادشاهان با هم.</p>
              <Pages rows={data.pages.slowest} empty="هنوز درخواست کافی نیامده." show={(r) => ({ value: r.avgMs, sub: `${n(r.requests)} درخواست · کندترین ${n(r.maxMs)}` })} />
            </Card>
            <Card title="شلوغ‌ترین بخش‌ها" action={<span className="adm-muted adm-small">ساعت گذشته</span>}>
              <p className="adm-muted adm-small">تعداد درخواست هر گروه صفحه. این دو فهرست فقط از زمان روشن شدن سایت شمرده می‌شوند و در تاریخچهٔ بالا نیستند.</p>
              <Pages rows={data.pages.busiest} empty="هنوز درخواست کافی نیامده." show={(r) => ({ value: r.requests, sub: `میانگین ${n(r.avgMs)} میلی‌ثانیه` })} />
            </Card>
            <Card title="آخرین هشدارها و خطاها" action={<span className="adm-muted adm-small">از وقتی سایت روشن شده</span>}>
              {report.lines.length === 0 ? <p className="adm-muted">چیزی ثبت نشده؛ یعنی خوب است.</p> : (
                <ol className="adm-h-lines">
                  {report.lines.map((l, i) => (
                    <li key={`${l.at}-${i}`} data-level={l.level}>
                      <span>{new Intl.DateTimeFormat('fa-IR', { timeStyle: 'short', timeZone: 'Asia/Tehran' }).format(l.at)}</span>
                      <b>{l.level === 'error' ? 'خطا' : 'هشدار'}</b>
                      <bdi>{l.scope}: {l.msg}</bdi>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </div>
          <p className="adm-muted adm-small adm-h-foot">برای دیدن جزئیات دقیق (کندترین پرسش‌ها، مسیر هر درخواست) از ابزار OpenObserve استفاده کنید؛ راه رفتن به آن در <bdi>docs/observability.md</bdi> آمده. این صفحه بدون آن هم کار می‌کند.</p>
        </>
      )}
    </div>
  )
}
