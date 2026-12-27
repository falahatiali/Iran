/* «ویژهٔ اعضا»: the parts of the site that ask for an account. One list, so the wall a guest sees, the admin's switch
 * and the server all speak of the same doors. A door is open to everyone when its switch is off; the admin turns each
 * one on or off in the panel (/admin/gates) and the choice is kept in the database. The reading pages (rulers,
 * dynasties, events, cities, the library) are never behind a door: they are what search engines bring readers to. */

export interface GateDef {
  /** shown to the admin and above the wall */
  label: string
  /** one line for the guest: what is behind the door */
  pitch: string
  /** what an account gives here, at most three short lines */
  perks: readonly string[]
  /** where the door stands, for the admin */
  where: string
  /** the switch's state before the admin has ever touched it */
  defaultOn: boolean
}

export const GATES = {
  'fal-diary': {
    label: 'دفتر فال حافظ',
    pitch: 'فال دوم امروز و دفتر فال‌هایت برای اعضاست.',
    perks: ['هر روز هر چند فال که بخواهی', 'همهٔ فال‌هایت با تاریخ، در دفتر فال', 'روی هر گوشی و مرورگری با تو می‌آید'],
    where: 'فال حافظ در /library/hafez',
    defaultOn: true,
  },
  notebook: {
    label: 'دفتر من',
    pitch: 'مرور جمله‌هایی که نگه داشته‌ای برای اعضاست.',
    perks: ['مرور پس از ۱، ۷ و ۳۰ روز', 'جمله‌هایی که از متن‌ها برداشته‌ای، یک‌جا'],
    where: '/notebook',
    defaultOn: false,
  },
  'year-report': {
    label: 'کارنامهٔ سال',
    pitch: 'کارنامهٔ سال برای اعضاست.',
    perks: ['سال تو در تاریخ ایران، برگ به برگ', 'کارت هم‌رسانی با نام خودت'],
    where: '/year',
    defaultOn: false,
  },
  narrator: {
    label: 'از راوی بپرس',
    pitch: 'پرسیدن از راوی برای اعضاست.',
    perks: ['پرسشت را بنویس؛ راوی از متن‌های خود سایت جواب می‌خواند', 'هر پاسخ با پیوند به همان صفحه و منابعش', 'روزی تا ۳۰ پرسش'],
    where: '/ask',
    defaultOn: true,
  },
  'course-certificate': {
    label: 'گواهی «هفت روز با ایران»',
    pitch: 'گواهی پایان دوره به نام اعضا نوشته می‌شود.',
    perks: ['گواهی با نام، تاریخ و شمارهٔ عضویت تو', 'نشان «دانش‌آموخته» روی نمایه‌ات', 'برای چاپ یا فرستادن به دوستان'],
    where: 'پایان دوره در /course',
    defaultOn: true,
  },
  'weekly-early': {
    label: 'پروندهٔ هفته، یک هفته زودتر',
    pitch: 'پروندهٔ این هفته تا هفت روز فقط برای اعضاست.',
    perks: ['هر پرونده را یک هفته زودتر از دیگران بخوان', 'پرونده‌های پیشین برای همه باز است'],
    where: '/weekly',
    defaultOn: true,
  },
} as const satisfies Record<string, GateDef>

export type GateId = keyof typeof GATES
export type GateState = Record<GateId, boolean>
export const GATE_IDS = Object.keys(GATES) as GateId[]
export const isGateId = (v: unknown): v is GateId => typeof v === 'string' && Object.hasOwn(GATES, v)

export const defaultGates = (): GateState => Object.fromEntries(GATE_IDS.map((id) => [id, GATES[id].defaultOn])) as GateState

/** The admin's saved choices over the defaults; a row for a door that no longer exists is ignored. */
export function resolveGates(rows: readonly { id: string; enabled: boolean }[]): GateState {
  const state = defaultGates()
  for (const r of rows) if (isGateId(r.id)) state[r.id] = r.enabled
  return state
}

/** Is this reader stopped at this door? Unknown session (null) stops nobody: the wall never flashes at a member. */
export const isWalled = (gates: Partial<GateState> | null | undefined, id: GateId, signedIn: boolean | null): boolean => signedIn === false && (gates?.[id] ?? GATES[id].defaultOn)

/* «دفتر فال» */
export const FAL = { perDay: 40, keep: 200, guestPerDay: 1 } as const
export const FAL_GUEST_KEY = 'ih.fal.guest'
export interface FalDraw { ghazal: number; at: number }
