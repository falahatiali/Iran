/* «قدم‌ها»: the road a visitor is meant to take inside each feature, in order. The admin's report reads the raw step
 * counts against this list, so a funnel has a fixed order, every step of the road is shown (also the ones nobody
 * reached), and each step says how many came through from the one before it. A step that is not on the road (a side
 * door, an error) is listed after it, without a share. A feature that is not listed here still shows its steps, in
 * the order they were first seen. Shared by the server and the admin's page. */

export interface Funnel {
  label: string
  /** the main road, first step to the goal */
  path: readonly string[]
}

export const FUNNELS: Record<string, Funnel> = {
  account: { label: 'ورود و نام‌نویسی', path: ['open', 'submit', 'signed-in'] },
  join: { label: '«مُهرت را نگه دار» تا عضویت', path: ['shown', 'click', 'signed-in'] },
  fal: { label: 'فال حافظ', path: [] },
  course: { label: 'گواهی هفت روز با ایران', path: [] },
  invite: { label: 'دعوت دوستان', path: ['open', 'click', 'joined'] },
  narrator: { label: 'از راوی بپرس', path: [] },
  weekly: { label: 'پروندهٔ هفته', path: ['open', 'read'] },
  'member-card': { label: 'کارت عضویت', path: [] },
  comment: { label: 'دیدگاه نوشتن', path: ['submit', 'posted'] },
  'yalda-card': { label: 'کارت یلدا و نوروز', path: ['open', 'pick-verse', 'pick-design', 'name-set', 'share'] },
  'iran-seen': { label: 'چند درصد ایران را دیده‌ای؟', path: ['open', 'first-mark', 'result', 'share'] },
  'khat-khan': { label: 'خط‌خوان', path: ['open', 'try', 'read', 'archive'] },
  rasti: { label: 'راستش را بگو', path: ['open', 'check', 'open-entry', 'share'] },
  'rights-ledger': { label: 'دفتر حق', path: ['open', 'filter'] },
  qabaleh: { label: 'قباله‌خانه', path: ['open', 'open-case', 'case'] },
  house: { label: 'خانه و حریم', path: ['open', 'walk'] },
  'name-poem': { label: 'شعر پنهان در نام تو', path: ['open', 'made'] },
  abjad: { label: 'ابجدیار', path: ['open', 'count'] },
  between: { label: 'میان من و تو', path: ['open', 'made'] },
  weddings: { label: 'عروسی در هفت اقلیم', path: ['open', 'region', 'compare'] },
  'safarnameh-book': { label: 'سفرنامهٔ ناصرخسرو (کتاب)', path: ['open', 'begin', 'section', 'place'] },
  'family-scroll': { label: 'طومار خاندان', path: ['open', 'add', 'png'] },
  'ask-elders': { label: 'از خودش بپرس', path: ['open', 'start', 'answer', 'export'] },
  replay: { label: 'نامه می‌رسد', path: ['open', 'start', 'instalment-open', 'share'] },
  corners: { label: 'چهار گوشهٔ من', path: ['open', 'first-town', 'made', 'share'] },
  whoami: { label: 'تو کدام چهرهٔ تاریخی؟', path: ['open', 'start', 'answer', 'result', 'share'] },
  duel: { label: 'دوئل دوستان', path: ['open', 'start', 'answer', 'finish', 'share'] },
  'where-iran': { label: 'کجای ایران؟', path: ['open', 'guess', 'finish', 'share'] },
  'life-line': { label: 'زندگی من کنار تاریخ', path: ['open', 'submit', 'event-open', 'share'] },
  'friday-cup': { label: 'جام جمعه', path: ['open', 'enter', 'answer', 'finish', 'share'] },
  'year-report': { label: 'کارنامهٔ سال', path: ['open', 'pick-year', 'next', 'share'] },
  'my-class': { label: 'کلاس من', path: [] },
  'one-minute': { label: 'ایران در یک دقیقه', path: [] },
  'shahnameh-dossier': { label: 'پروندهٔ شاهنامه', path: [] },
  'rah-khun': { label: 'راه خون', path: ['start', 'reveal', 'win'] },
  moshaereh: { label: 'مشاعرهٔ زنده', path: [] },
  morris: { label: 'دوز دوازده‌سنگه', path: [] },
  caravan: { label: 'کاروان در صفحه‌ها', path: ['join', 'arrive', 'next', 'road-end'] },
  mapgame: { label: 'نقشه‌بازی', path: ['open', 'start', 'finish'] },
  houses: { label: 'هفت خاندان بزرگ', path: ['open', 'house', 'read-end'] },
  arash: { label: 'آرش کمانگیر', path: ['open', 'start', 'finish', 'upgrade'] },
}

const STEP_LABEL: Record<string, string> = {
  explore: 'گشت روی نقشه', 'city-open': 'باز کردن صفحهٔ شهر',
  sound: 'روشن یا خاموش کردن صدا', fakes: 'گزینهٔ «مگه داریم؟»', 'endless-start': 'آغاز ایرانِ بی‌پایان', 'endless-rule': 'روشن شدن یک قانون', 'endless-boss': 'رسیدن به غول آخر',
  'endless-boss-won': 'بردن غول آخر', 'endless-end': 'پایان ایرانِ بی‌پایان', 'endless-share': 'هم‌رسانی نتیجهٔ بی‌پایان',
  mine: 'دیدن «ایرانِ من»', strengthen: 'آغاز دور تقویتی', makeup: 'آغاز دور جبرانی', 'friend-open': 'باز کردن پیوند دوست',
  open: 'باز کردن', start: 'آغاز', submit: 'فرستادن', answer: 'پاسخ دادن', finish: 'پایان', result: 'دیدن نتیجه', share: 'هم‌رسانی', enter: 'ورود به مسابقه',
  guess: 'حدس زدن', win: 'برد', reveal: 'گشودن', posted: 'ثبت شد', 'signed-in': 'وارد شد', 'save-image': 'ذخیرهٔ تصویر', 'copy-link': 'رونوشت پیوند',
  'pick-verse': 'گزیدن بیت', 'pick-design': 'گزیدن طرح', 'name-set': 'نوشتن نام', 'first-mark': 'نخستین نشان', 'pick-year': 'گزیدن سال', next: 'برگ بعد',
  'event-open': 'باز کردن رویداد', 'need-sign-in': 'نیاز به ورود', 'verify-sent': 'نامهٔ تأیید فرستاده شد', failed: 'ناموفق', 'solo-start': 'بازی تک‌نفره',
  join: 'همراه شدن با کاروان', arrive: 'رسیدن به منزل', 'road-end': 'پایان راه', resume: 'ادامهٔ نیمه‌خوانده',
  shown: 'پیشنهاد دیده شد', click: 'روی ورود زد', close: 'پیشنهاد را بست',
  house: 'باز کردن یک خاندان', 'read-end': 'خواندن تا پایان', region: 'باز کردن یک ناحیه', count: 'نوشتن یک متن', compare: 'مقایسهٔ دو ناحیه',
}

export const featureLabel = (feature: string) => FUNNELS[feature]?.label ?? feature
export const stepLabel = (step: string) => STEP_LABEL[step] ?? null

export interface StepTally { step: string; events: number; visits: number; people: number; firstAt: number; lastAt: number }
export interface FunnelStep {
  step: string
  label: string | null
  events: number; visits: number; people: number; lastAt: number
  /** on the feature's main road */
  main: boolean
  /** visits here per hundred visits at the step before it on the road (never above 100); null off the road or at its head */
  fromPrev: number | null
  /** visits here per hundred visits at the head of the road */
  fromFirst: number | null
}

const share = (part: number, all: number) => (all > 0 ? Math.min(100, Math.round((part / all) * 100)) : 0)

/** A feature's raw step counts, laid on its road. `conversion` is the goal per hundred of the head; null without a road. */
export function shapeFunnel(feature: string, tallies: StepTally[]): { steps: FunnelStep[]; conversion: number | null } {
  const path = FUNNELS[feature]?.path ?? []
  const by = new Map(tallies.map((t) => [t.step, t]))
  const main: FunnelStep[] = []
  let head = 0, prev = 0
  path.forEach((id, i) => {
    const t = by.get(id)
    const visits = t?.visits ?? 0
    if (i === 0) head = visits
    main.push({
      step: id, label: stepLabel(id), events: t?.events ?? 0, visits, people: t?.people ?? 0, lastAt: t?.lastAt ?? 0, main: true,
      fromPrev: i === 0 ? null : share(visits, prev), fromFirst: i === 0 ? null : share(visits, head),
    })
    prev = visits
  })
  const side = tallies.filter((t) => !path.includes(t.step))
    .sort((a, b) => (path.length ? b.events - a.events : a.firstAt - b.firstAt) || (a.step < b.step ? -1 : 1))
    .map((t): FunnelStep => ({ step: t.step, label: stepLabel(t.step), events: t.events, visits: t.visits, people: t.people, lastAt: t.lastAt, main: false, fromPrev: null, fromFirst: null }))
  return { steps: [...main, ...side], conversion: main.length > 1 ? share(main[main.length - 1].visits, head) : null }
}
