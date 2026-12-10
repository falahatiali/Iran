/** Meta descriptions of the site's page families, each built only from what that page itself shows (see
 * src/lib/metaDescription.ts for the fitting rules). */
import { composeDescription, firstFitting, listFitting, opening, sentences, wholeOrLeading } from './metaDescription'
import { fa, range } from './format'

interface Named { name: string }
interface Span { start: number; end: number | null }

/** A featured king: name and dynasty with the ruler's one-line description, the reign, then the dossier's lede. */
export function featuredKingDescription(ruler: Named & { description: string }, dynastyName: string, fk: { reign: { fa: string }; lede: { fa: string } }): string {
  return composeDescription(
    opening(`${ruler.name} (${dynastyName}): ${ruler.description}`),
    { fill: `دوران فرمانروایی: ${fk.reign.fa}` },
    { fill: (room) => opening(fk.lede.fa)(room) ?? firstFitting(...sentences(fk.lede.fa))(room) },
    { fill: firstFitting('پرونده‌ای با نقشه، رویدادها و منابع.', 'با نقشه و منابع.') },
  )
}

/** A dynasty: its span and summary, its capital, and how many rulers and events the page lists. */
export function dynastyDescription(d: Named & Span & { summary: string; capital: string }, rulers: number, events: number): string {
  return composeDescription(
    (room) => opening(`${d.name} (${range(d.start, d.end)}): ${d.summary}`)(room)
      ?? opening(`${d.name}: ${d.summary}`)(room) ?? opening(d.summary)(room) ?? `${d.name} (${range(d.start, d.end)}).`,
    { fill: `پایتخت: ${d.capital}.` },
    { fill: firstFitting(`${fa(rulers)} فرمانروا و ${fa(events)} رویداد، با شجره‌نامه و منابع.`, 'با شجره‌نامه و منابع.') },
  )
}

/** An era: all its dynasties in order (with their spans when they fit, else a named few), how many, and their capitals. */
export function eraDescription(name: string, list: readonly (Named & Span & { capital: string })[]): string {
  const join = (items: string[]) => (items.length === 1 ? items[0] : `${items.slice(0, -1).join('، ')} و ${items[items.length - 1]}`)
  const start = Math.min(...list.map((d) => d.start))
  const end = list.some((d) => d.end === null) ? null : Math.max(...list.map((d) => d.end ?? 0))
  return composeDescription(
    (room) => firstFitting(`${name}: ${join(list.map((d) => `${d.name} (${range(d.start, d.end)})`))}`, `${name}: ${join(list.map((d) => d.name))}`)(room)
      ?? listFitting(`${name}، از جمله `, list.map((d) => d.name))(room),
    list.length > 0 && { fill: firstFitting(`${fa(list.length)} دودمان در بازهٔ ${range(start, end)}، هر کدام با فرمانروایان و رویدادهایش.`, `${fa(list.length)} دودمان، هر کدام با فرمانروایان و رویدادهایش.`) },
    { fill: listFitting('پایتخت‌ها: ', [...new Set(list.map((d) => d.capital))]) },
  )
}

/** A province: centre and census population, the dynasties whose capital lay in it, its places and events, and the
 * memorial's count when the page links to it. */
export function provinceDescription(v: {
  province: { name: string; capital: string; population: number }
  links: { dynasties: Named[]; places: Named[]; events: { title: string }[]; dey: { count: number } | null }
}): string {
  const { province: p, links } = v
  return composeDescription(
    `استان ${p.name}، به مرکزیت ${p.capital}: جمعیت ${p.population.toLocaleString('fa-IR')} نفر در سرشماری ۱۳۹۵.`,
    links.dynasties.length > 0 && listFitting('پایتخت ', links.dynasties.map((d) => d.name), { tail: ' در این استان بود' }),
    { fill: listFitting('جاهای تاریخی: ', links.places.map((x) => x.name)) },
    { fill: listFitting('رویدادها: ', links.events.map((e) => `«${e.title}»`)) },
    links.dey && { fill: `نام ${fa(links.dey.count)} جان‌باختهٔ دی ۱۴۰۴ از این استان.` },
    { fill: 'با پیوند به پرونده‌های سایت.' },
  )
}

/** A place: its lede (or the lede's first clauses), then its fact card. */
export function placeDescription(place: { lede: { fa: string }; facts: { label: { fa: string }; value: { fa: string } }[] }): string {
  return composeDescription(
    wholeOrLeading(place.lede.fa),
    { fill: listFitting('', place.facts.map((f) => `${f.label.fa}: ${f.value.fa}`), { sep: '؛ ' }) },
  )
}

/** A Shahnameh story: its summary, then where it stands in the book. */
export function shahnamehDescription(entry: { title: string; summary: string; epithet?: string }): string {
  return composeDescription(
    wholeOrLeading(entry.summary),
    { fill: firstFitting(entry.epithet && `داستان «${entry.title}» در شاهنامهٔ فردوسی: ${entry.epithet}`, `داستان «${entry.title}» در شاهنامهٔ فردوسی`, 'از شاهنامهٔ فردوسی') },
  )
}

/** One province of the Dey 1404 memorial: how many names, from which annex of the IHRNGO report. */
export function deyProvinceDescription(province: string, count: number, annex: { first: number; second: number }): string {
  return composeDescription(
    `نام ${fa(count)} جان‌باختهٔ استان ${province} در سرکوب اعتراضات دی‌ماه ۱۴۰۴، با سن و تاریخ هر جا که ثبت شده، به ثبت سازمان حقوق بشر ایران.`,
    { fill: annex.second > 0
      ? firstFitting(`${fa(annex.first)} نام از پیوست یکم گزارش و ${fa(annex.second)} نام از پیوست دوم آن است.`, `${fa(annex.first)} نام از پیوست یکم و ${fa(annex.second)} از پیوست دوم.`)
      : firstFitting('همهٔ این نام‌ها از پیوست یکم گزارش است.', 'همه از پیوست یکم گزارش.') },
  )
}
