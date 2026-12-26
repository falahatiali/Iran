/* Turns the raw numbers of the running site into the cards of the admin's health page. Pure: no I/O, so each rule is
 * tested. Thresholds are chosen for the 4 GB server and the site's 1 GB container; each card says what it means. */
import type { HealthCard, HealthReport, HealthStatus } from '../../lib/healthTypes'
import type { LiveCollector, LiveLine, Summary } from '../observability/live'

export interface Snapshot {
  now: number
  uptimeSec: number
  /** the two databases answered a trivial question */
  db: { content: boolean; readers: boolean }
  traffic: Summary
  /** the last hour, per minute, for the small chart */
  chart: Summary['perMinute']
  lines: LiveLine[]
  memory: { rss: number; limit: number }
  disk: { free: number; total: number } | null
  /** null when the readers' database is not Postgres */
  pg: { up: boolean; connections: number; max: number; longestSec: number; waitingLocks: number; size: number } | null
  collector: LiveCollector
  /** newest in-app backup (SQLite only); null = not applicable, `none` = expected but missing */
  backup: { at: number; bytes: number } | 'none' | null
}

const MB = 1024 ** 2
const GB = 1024 ** 3
const fa = (x: number, d = 0) => new Intl.NumberFormat('fa-IR', { maximumFractionDigits: d }).format(x)
const size = (b: number) => (b >= GB ? `${fa(b / GB, 1)} گیگابایت` : `${fa(Math.round(b / MB))} مگابایت`)
const dur = (ms: number) => (ms >= 1000 ? `${fa(ms / 1000, 1)} ثانیه` : `${fa(ms)} میلی‌ثانیه`)
const up = (sec: number) => { const m = Math.floor(sec / 60); return m < 1 ? 'کمتر از یک دقیقه' : m < 60 ? `${fa(m)} دقیقه` : m < 2880 ? `${fa(Math.floor(m / 60))} ساعت` : `${fa(Math.floor(m / 1440))} روز` }
const age = (ms: number) => { const m = Math.round(ms / 60_000); return m < 1 ? 'همین الان' : m < 60 ? `${fa(m)} دقیقه پیش` : m < 2880 ? `${fa(Math.round(m / 60))} ساعت پیش` : `${fa(Math.round(m / 1440))} روز پیش` }
const RANK: Record<HealthStatus, number> = { ok: 0, info: 0, warn: 1, bad: 2 }

export function buildReport(s: Snapshot): HealthReport {
  const cards: HealthCard[] = []
  const t = s.traffic

  // 1. is the site itself working: both databases answer
  const down = [!s.db.content && 'پایگاه محتوا', !s.db.readers && 'پایگاه کاربران'].filter(Boolean) as string[]
  cards.push(down.length
    ? { id: 'site', title: 'سایت', status: 'bad', value: 'مشکل دارد', meaning: `${down.join(' و ')} جواب نمی‌دهد؛ بخشی از صفحه‌ها کار نمی‌کنند.`, action: 'روی سرور لاگ سایت و پایگاه را ببینید: docker-compose logs --tail 50' }
    : { id: 'site', title: 'سایت', status: 'ok', value: 'کار می‌کند', meaning: `هر دو پایگاه جواب می‌دهند. سایت ${up(s.uptimeSec)} است که بی‌وقفه روشن است.` })

  // 2. speed: the 95th percentile answer time over the last quarter hour
  if (!t.requests || t.p95Ms == null) cards.push({ id: 'speed', title: 'سرعت', status: 'info', value: 'داده‌ای نیست', meaning: `در ${fa(t.windowMin)} دقیقهٔ گذشته درخواستی نیامده یا سایت تازه راه افتاده.` })
  else {
    const st: HealthStatus = t.p95Ms <= 500 ? 'ok' : t.p95Ms <= 1500 ? 'warn' : 'bad'
    cards.push({
      id: 'speed', title: 'سرعت', status: st, value: `بیشتر از ۹۵٪ زیر ${dur(t.p95Ms)}`,
      meaning: st === 'ok' ? `میانگین پاسخ ${dur(t.avgMs ?? 0)} است؛ خواننده‌ها سریع جواب می‌گیرند.` : `میانگین پاسخ ${dur(t.avgMs ?? 0)}؛ بعضی خواننده‌ها منتظر می‌مانند.`,
      action: st === 'ok' ? undefined : 'ببینید آیا کار سنگینی (پشتیبان، ساخت صفحه) در جریان است؛ اگر ماند، حافظه و پایگاه را در همین صفحه نگاه کنید.',
    })
  }

  // 3. errors: share of answers that were a server error
  if (!t.requests) cards.push({ id: 'errors', title: 'خطاها', status: 'info', value: 'داده‌ای نیست', meaning: 'هنوز درخواستی شمرده نشده.' })
  else {
    const pct = (t.errors / t.requests) * 100
    const st: HealthStatus = t.errors === 0 ? 'ok' : pct < 1 ? 'warn' : 'bad'
    cards.push({
      id: 'errors', title: 'خطاها', status: st, value: t.errors ? `${fa(t.errors)} خطا از ${fa(t.requests)} درخواست` : 'بدون خطا',
      meaning: t.errors === 0 ? `در ${fa(t.windowMin)} دقیقهٔ گذشته هیچ خواننده‌ای صفحهٔ خطا ندید.` : `${fa(Math.round(pct * 10) / 10)}٪ از پاسخ‌ها در ${fa(t.windowMin)} دقیقهٔ گذشته خطای سرور بودند.`,
      action: t.errors ? 'آخرین خطاها را در پایین همین صفحه بخوانید.' : undefined,
    })
  }

  // 4. memory against the container's limit
  const mp = s.memory.limit ? (s.memory.rss / s.memory.limit) * 100 : 0
  const mst: HealthStatus = mp < 70 ? 'ok' : mp < 85 ? 'warn' : 'bad'
  cards.push({
    id: 'memory', title: 'حافظه', status: mst, value: `${size(s.memory.rss)} از ${size(s.memory.limit)}`,
    meaning: mst === 'ok' ? 'سایت جای کافی دارد.' : mst === 'warn' ? 'حافظه رو به پر شدن است؛ اگر بالاتر رفت سایت خودکار دوباره راه می‌افتد.' : 'حافظه تقریباً پر است؛ سایت ممکن است خودش را دوباره راه بیندازد.',
    action: mst === 'ok' ? undefined : 'اگر چند بار تکرار شد، سقف حافظهٔ سایت را در docker-compose.prod.yml بالا ببرید.',
  })

  // 5. disk
  if (s.disk) {
    const free = (s.disk.free / s.disk.total) * 100
    const st: HealthStatus = free > 20 ? 'ok' : free > 10 ? 'warn' : 'bad'
    cards.push({
      id: 'disk', title: 'دیسک', status: st, value: `${size(s.disk.free)} آزاد از ${size(s.disk.total)}`,
      meaning: st === 'ok' ? 'جای خالی کافی است.' : 'دیسک رو به پر شدن است؛ وقتی پر شود پایگاه و پشتیبان‌ها نمی‌نویسند.',
      action: st === 'ok' ? undefined : 'روی سرور: docker system prune (ایمیج‌های قدیمی) و بررسی پوشهٔ پشتیبان‌ها.',
    })
  }

  // 6. the readers' database
  if (s.pg) {
    const p = s.pg
    const used = p.max ? (p.connections / p.max) * 100 : 0
    const st: HealthStatus = !p.up ? 'bad' : used >= 80 || p.longestSec > 60 ? 'bad' : used >= 60 || p.longestSec > 10 || p.waitingLocks > 0 ? 'warn' : 'ok'
    cards.push(!p.up
      ? { id: 'database', title: 'پایگاه کاربران', status: 'bad', value: 'جواب نمی‌دهد', meaning: 'سایت به پستگرس نمی‌رسد؛ ورود، نظر و بازی‌ها کار نمی‌کنند.', action: 'روی سرور: docker-compose -p iran-db -f docker-compose.db.yml ps و logs irandb' }
      : { id: 'database', title: 'پایگاه کاربران', status: st, value: `${fa(p.connections)} از ${fa(p.max)} اتصال، ${size(p.size)}`,
          meaning: st === 'ok' ? 'پستگرس سالم است و کار سنگینی ندارد.' : p.waitingLocks > 0 ? 'چند درخواست منتظر قفل‌اند.' : p.longestSec > 10 ? `یک پرسش ${fa(Math.round(p.longestSec))} ثانیه است که کار می‌کند.` : 'اتصال‌های پایگاه رو به پر شدن است.',
          action: st === 'ok' ? undefined : 'اگر ادامه یافت، پرسش‌های کند را در OpenObserve (Traces) ببینید.' })
  } else cards.push({ id: 'database', title: 'پایگاه کاربران', status: s.db.readers ? 'ok' : 'bad', value: 'SQLite', meaning: 'داده‌های کاربران روی فایل محلی است.' })

  // 7. the deep-dive tool (OpenObserve): optional, the site does not depend on it
  const c = s.collector
  cards.push(!c.on
    ? { id: 'deep', title: 'پایش عمیق', status: 'info', value: 'خاموش', meaning: 'ردیابی دقیق (OpenObserve) روشن نیست؛ این صفحه بدون آن هم کار می‌کند.', action: 'برای روشن کردن: OTEL_ENABLED=on در فایل env سایت.' }
    : c.up
      ? { id: 'deep', title: 'پایش عمیق', status: 'ok', value: 'وصل است', meaning: 'ردیابی دقیق (OpenObserve) داده می‌گیرد؛ برای کندوکاو جزئی به آن بروید.', action: 'آدرس: تونل SSH به پورت ۵۰۸۰ (راهنما در docs/observability.md).' }
      : { id: 'deep', title: 'پایش عمیق', status: 'warn', value: 'جواب نمی‌دهد', meaning: 'OpenObserve پاسخ نمی‌دهد؛ سایت خودش درست کار می‌کند و فقط ردیابی دقیق متوقف است.', action: 'روی سرور: docker-compose -p iran-obs -f docker-compose.obs.yml up -d' })

  // 8. backup
  if (s.backup === 'none') cards.push({ id: 'backup', title: 'پشتیبان', status: 'warn', value: 'هنوز پشتیبانی نیست', meaning: 'پشتیبان‌گیری روشن است ولی هنوز پشتیبانی ساخته نشده (شاید سایت تازه راه افتاده).', action: 'فرمان npm run db:backup now را اجرا کنید و لاگ را ببینید.' })
  else if (s.backup) {
    const days = (s.now - s.backup.at) / 86_400_000
    const st: HealthStatus = days < 1.5 ? 'ok' : days < 3 ? 'warn' : 'bad'
    cards.push({ id: 'backup', title: 'پشتیبان', status: st, value: age(s.now - s.backup.at), meaning: st === 'ok' ? 'آخرین پشتیبان تازه است.' : 'پشتیبان‌گیری شبانه انجام نشده.', action: st === 'ok' ? undefined : 'لاگ پشتیبان را بخوانید.' })
  } else cards.push({ id: 'backup', title: 'پشتیبان', status: 'info', value: 'روی سرور', meaning: 'پشتیبان پستگرس را کانتینر جداگانه می‌سازد و از این صفحه دیده نمی‌شود.', action: 'هر چند روز یک بار روی سرور: docker-compose -p iran-db -f docker-compose.db.yml logs --tail 5 irandb-backup' })

  const worst = cards.reduce<number>((a, x) => Math.max(a, RANK[x.status]), 0)
  const bad = cards.filter((x) => x.status === 'bad').length
  const warn = cards.filter((x) => x.status === 'warn').length
  const overall = worst === 2 ? 'bad' : worst === 1 ? 'warn' : 'ok'
  return {
    at: s.now, overall, uptimeSec: s.uptimeSec, cards,
    headline: overall === 'ok' ? 'همه‌چیز خوب است' : overall === 'warn' ? `${fa(warn)} مورد نیاز به توجه دارد` : `${fa(bad)} مشکل جدی`,
    traffic: s.chart, lines: s.lines.slice().reverse(),
  }
}
