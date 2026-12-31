/* «نقشهٔ بی‌رحم»: the hint after a wrong tap and the short teasing or kind line of the map. Every line is a fixed
 * template filled from the real mistake (distance, direction, sea, desert, border); nothing is written by a model.
 * The map teases the tap, never a town, a province or its people. */
import { fa } from '../format'
import { distanceOutside } from './geo'
import { COMPASS_FA, KM_PER_UNIT, compass, isCoastal, kmBetween, terrainAt, type Compass, type Terrain } from './where'

const roundKm = (km: number) => (km < 150 ? Math.max(1, Math.round(km)) : Math.round(km / 10) * 10)

/** «فقط ۱۲ کیلومتر، کمی به شمال» */
export function hintLine(km: number, dir: Compass): string {
  const n = fa(roundKm(km)), to = COMPASS_FA[dir]
  if (km < 60) return `فقط ${n} کیلومتر، کمی به ${to}`
  if (km < 250) return `${n} کیلومتر، به سمت ${to}`
  return `حدود ${n} کیلومتر، خیلی دورتر به سمت ${to}`
}

export type TeaseKind =
  | 'portInDesert' | 'gulf' | 'oman' | 'caspian' | 'abroad' | 'far' | 'mid' | 'close'
  | 'streak' | 'secondTry' | 'fakeFooled' | 'fakeCaught' | 'realDenied'

/** {name} the place asked, {km} the distance, {dir} the way to go, {n} answers in a row */
export const TEASES: Record<TeaseKind, readonly string[]> = {
  portInDesert: [
    'بندر را وسط کویر گذاشتی! کشتی‌ها شن‌سواری بلد نیستند.',
    '«{name}» کنار دریاست. آن‌جا که زدی فقط دریای شن دارد.',
    'تا «{name}» {km} کیلومتر راه است. قایقت را در کویر کجا می‌بندی؟',
  ],
  gulf: [
    'آن‌جا خلیج فارس است! برای این پرسش قایق لازم نبود.',
    'انگشتت افتاد توی آب! خشکی کمی بالاتر است.',
    'ماهی‌های خلیج فارس تعجب کردند. دوباره روی خشکی بزن.',
  ],
  oman: [
    'آن‌جا دریای عمان است! خشکی کمی بالاتر است.',
    'زدی وسط دریا. موج‌ها نشانی بلد نیستند!',
  ],
  caspian: [
    'آن‌جا دریای خزر است! ماهی دارد، ولی جواب این پرسش را ندارد.',
    'زدی وسط خزر. شنا بلدی؟',
  ],
  abroad: [
    'از مرز رد شدی! آن‌جا دیگر ایران نیست.',
    'گذرنامه لازم شد! برگرد داخل نقشه.',
    'آن‌جا خانهٔ همسایه است. جواب همین‌جا در ایران است.',
  ],
  far: [
    '{km} کیلومتر آن‌طرف‌تر! با هواپیما هم راه درازی است.',
    'نقشه را برعکس گرفته‌ای؟ «{name}» {km} کیلومتر به سمت {dir} است.',
    'این یکی سفر دور و درازی شد: {km} کیلومتر خطا.',
    'انگشتت رفت گردش! «{name}» آن سرِ نقشه است.',
  ],
  mid: [
    'نزدیک نبود: {km} کیلومتر به سمت {dir} برو.',
    'هنوز راه مانده: {km} کیلومتر تا «{name}».',
    'چند ساعتی با ماشین راه است. به سمت {dir} نگاه کن.',
  ],
  close: [
    'آخ! فقط {km} کیلومتر فاصله بود.',
    'خیلی نزدیک بود. دستت گرم است.',
    'همسایهٔ دیواربه‌دیوارش را زدی. آفرین به این نزدیکی!',
    'تقریباً گرفتی! یک قدم آن‌طرف‌تر.',
  ],
  streak: [
    '{n} تا پشت سر هم! نقشه دارد عرق می‌کند.',
    '{n} پاسخ درست پیاپی. نقشه‌شناس شدی!',
    'دستت روی نقشه راه افتاده: {n} تا پشت هم.',
    'نقشهٔ بی‌رحم این بار کم آورد: {n} تا درست!',
  ],
  secondTry: [
    'بار دوم گرفتی. نقشه یک هیچ جلو بود، مساوی شد!',
    'دیدی بلد بودی؟',
  ],
  fakeFooled: [
    'گول خوردی! «{name}» را خودمان ساخته بودیم.',
    '«{name}» فقط روی نقشهٔ خیال ما هست.',
    'دنبالش نگرد. «{name}» در هیچ نقشه‌ای نیست.',
  ],
  fakeCaught: [
    'آفرین! «{name}» ساختگی بود و گول نخوردی.',
    'درست گفتی، همچین جایی نداریم.',
    'چشمت تیز است! «{name}» را از خودمان درآورده بودیم.',
  ],
  realDenied: [
    'داریم! «{name}» واقعی است و سر جایش نشسته.',
    'این یکی راست بود. «{name}» روی نقشه هست.',
    'نقشه دلخور شد: «{name}» واقعاً هست!',
  ],
}

export const TEASE_COUNT = Object.values(TEASES).reduce((n, l) => n + l.length, 0)

export interface Facts { name?: string; km?: number; dir?: Compass; n?: number }
/** one line of a kind; `turn` picks which (any whole number, so the lines rotate) */
export function tease(kind: TeaseKind, facts: Facts, turn: number): string {
  const list = TEASES[kind]
  return list[((turn % list.length) + list.length) % list.length]
    .replaceAll('{name}', facts.name ?? '')
    .replaceAll('{km}', facts.km == null ? '' : fa(roundKm(facts.km)))
    .replaceAll('{dir}', facts.dir ? COMPASS_FA[facts.dir] : '')
    .replaceAll('{n}', facts.n == null ? '' : fa(facts.n))
}

export const FAR_KM = 600, MID_KM = 250, CLOSE_KM = 25
/** the kind of line a wrong tap has earned, or none when the mistake is an ordinary one */
export function missKind(m: { km: number; tap: Terrain; targetCoastal: boolean }): TeaseKind | null {
  if (m.tap === 'gulf' || m.tap === 'oman' || m.tap === 'caspian' || m.tap === 'abroad') return m.tap
  if (m.tap === 'desert' && m.targetCoastal) return 'portInDesert'
  if (m.km >= FAR_KM) return 'far'
  if (m.km >= MID_KM) return 'mid'
  if (m.km <= CLOSE_KM) return 'close'
  return null
}
/** answers in a row that earn a kind word */
export const isStreak = (n: number) => n === 3 || n === 5 || n === 8 || (n >= 10 && n % 5 === 0)

export interface Miss { km: number; dir: Compass; hint: string; kind: TeaseKind | null }
/** A wrong tap at `tap`, measured against the right place: a dot at (x, y), or a province (its outline `d`, with
 * (x, y) its middle), for which the distance is the one to its border. */
export function judgeMiss(tap: { x: number; y: number }, target: { x: number; y: number; d?: string }): Miss {
  const km = target.d ? distanceOutside(tap.x, tap.y, target.d) * KM_PER_UNIT : kmBetween(tap.x, tap.y, target.x, target.y)
  const dir = compass(tap.x, tap.y, target.x, target.y)
  return { km, dir, hint: hintLine(km, dir), kind: missKind({ km, tap: terrainAt(tap.x, tap.y), targetCoastal: !target.d && isCoastal(target.x, target.y) }) }
}
