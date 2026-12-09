/* BirthdayStoryUseCase: the prompt and the validity rules of «روایت هوش مصنوعی». The model gets only the sourced facts
 * the page already shows (events of the day, its notables, festivals, the month's meaning, the rulers of the year), each with an id;
 * it must not add facts, and every paragraph must cite ids from that list (checked, with one repair round). */
import { birthdayStorySchema, type BirthdayStory, type StoryFact } from '../../lib/birthday/story'
import type { BirthdayDay } from '../../lib/birthday/types'
import type { AiUseCase } from '../ai/gateway'

export interface StoryFactFull extends StoryFact { text: string }

const clip = (s: string | undefined, n: number) => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, n)
const yearText = (y: number) => (y < 0 ? `${-y} پیش از میلاد` : `${y} میلادی`)

/** The facts of a day, with stable ids, in the order the page shows them. */
export function storyFacts(day: BirthdayDay): StoryFactFull[] {
  const out: StoryFactFull[] = []
  const exact = day.history.match === 'exact' || day.history.match === 'near'
  if (exact) {
    day.history.entries.slice(0, 8).forEach((e, i) => out.push({
      id: `e${i + 1}`, label: `${e.page}: ${e.title}`, href: e.href,
      text: `${day.history.match === 'exact' ? 'در همین روز' : 'در روزی نزدیک'} (${e.when}، سال ${yearText(e.y)}) · ${e.page}: ${e.title}. ${clip(e.body, 360)}`,
    }))
  }
  const KIND = { event: 'رویداد تاریخ ایران در همین روز', birth: 'زادروز در همین روز', death: 'درگذشت در همین روز' } as const
  const notables = [...day.notables.events.slice(0, 3), ...day.notables.births.slice(0, 3), ...day.notables.deaths.slice(0, 2)]
  notables.forEach((n, i) => out.push({
    id: `w${i + 1}`, label: n.name, href: n.href,
    text: `${KIND[n.kind]} (سال ${yearText(n.y)}): ${n.name}${n.about ? ` · ${clip(n.about, 160)}` : ''}`,
  }))
  day.festivals.forEach((f) => out.push({ id: `f-${f.slug}`, label: f.name, href: `/festivals/${f.slug}`, text: `جشن همین روز: ${f.name} (${f.dateLabel}) · ${clip(f.tagline, 200)}` }))
  if (day.nextFestival) {
    const f = day.nextFestival.festival
    out.push({ id: `n-${f.slug}`, label: f.name, href: `/festivals/${f.slug}`, text: `نخستین جشن پس از این زادروز: ${f.name}، ${day.nextFestival.days} روز بعد · ${clip(f.tagline, 160)}` })
  }
  if (day.month) out.push({ id: 'm', label: `ماه ${day.month.name}`, href: `/festivals/${day.month.feast.slug}`, text: `ماه ${day.month.name}: ${clip(day.month.meaning, 500)}` })
  if (day.year) {
    day.year.rulers.slice(0, 4).forEach((r) => out.push({ id: `r-${r.id}`, label: r.name, href: `/king/${r.id}`, text: `فرمانروا در سال تولد (${day.year!.gregorian} میلادی): ${r.name} از ${r.dynastyName}، از ${yearText(r.start)}${r.end != null ? ` تا ${yearText(r.end)}` : ''}` }))
    day.year.events.slice(0, 4).forEach((e, i) => out.push({ id: `y${i + 1}`, label: e.title, href: `/dynasty/${e.dynastySlug}`, text: `رویداد سال تولد (${yearText(e.year)}): ${e.title} · ${e.dynastyName}` }))
  }
  return out
}

const SYSTEM = `تو راوی تاریخ ایران برای سایت «تاریخ ایران» هستی؛ سایتی که فقط بر پایهٔ منابع می‌نویسد.
قانون‌ها:
- فقط و فقط از «واقعیت‌ها»ی داده‌شده استفاده کن. هیچ نام، تاریخ، عدد، رویداد یا ادعایی که در آن‌ها نیست نیاور؛ چیزی را حدس نزن.
- اگر واقعیت‌ها کم است، روایت را کوتاه کن؛ چیزی نساز.
- هر بخش باید شناسهٔ واقعیت‌هایی را که به کار برده در refs بیاورد؛ فقط شناسه‌های فهرست.
- فارسی روان و گرم، خطاب به «تو»، با ی و ک فارسی، نیم‌فاصله و گیومهٔ «». بی‌اغراق و بی‌داوری سیاسی.
- «scene» یعنی آن روزها روزی مانند این روز چگونه می‌گذشت، فقط با آنچه در واقعیت‌ها آمده؛ اگر داده‌ای برایش نیست، آن را نیاور.
- «connections» پیوندهای معنادار میان واقعیت‌ها (هم‌زمانی، هم‌روزی با جشن، فاصلهٔ سال‌ها)؛ «funFacts» نکته‌های کوتاه و شگفت که مستقیم از واقعیت‌ها برمی‌آیند (مثلاً فاصلهٔ دو رویداد به سال).
فقط یک شیء JSON برگردان با این شکل:
{"title": string, "narrative": string, "scene"?: string, "narrativeRefs": string[], "connections": [{"text": string, "refs": string[]}], "funFacts": [{"text": string, "refs": string[]}]}`

export interface StoryInput { day: BirthdayDay; facts: StoryFactFull[] }

export function birthdayStoryUseCase(): AiUseCase<StoryInput, BirthdayStory> {
  return {
    name: 'birthday-story',
    // 2: the day's notables (Wikidata) are among the facts
    version: 2,
    format: 'json',
    schema: birthdayStorySchema,
    temperature: 0.6,
    // the story depends on the day, and on the year only through the year's rulers and events
    cacheKey: ({ day }) => `${day.birthday.key}${day.year ? `:${day.year.gregorian}` : ''}`,
    messages: ({ day, facts }) => [
      { role: 'system', content: SYSTEM },
      {
        role: 'user',
        content: `زادروز: ${day.labels.jalali}${day.year ? ` ${day.year.jalali} خورشیدی (${day.year.gregorian} میلادی)` : ''} (${day.labels.gregorian}).\nواقعیت‌ها (شناسه: متن):\n${facts.map((f) => `${f.id}: ${f.text}`).join('\n')}`,
      },
    ],
    check: (v, { facts }) => checkStoryRefs(v, new Set(facts.map((f) => f.id))),
  }
}

/** every ref must be one of the ids supplied */
export function checkStoryRefs(v: BirthdayStory, ids: Set<string>): string[] {
  const bad = new Set<string>()
  for (const r of [...v.narrativeRefs, ...v.connections.flatMap((c) => c.refs), ...v.funFacts.flatMap((f) => f.refs)]) if (!ids.has(r)) bad.add(r)
  return bad.size ? [`unknown refs: ${[...bad].slice(0, 6).join(', ')} (use only: ${[...ids].join(', ')})`] : []
}
