/* Who a celebratory line may name. «هم‌روز با …» on a share card is a greeting, so it names a person known first for
 * culture, science, art or sport, never one known mainly for a political, official, military or clerical role. The
 * role is read from the person's Wikidata description (a short phrase such as «بازیگر ایرانی»); a person with no
 * description cannot be shown to be non-political, so is not offered either. Pure. */

/** known first for an office of the Islamic Republic, its armed forces or its clergy (the rule «هم‌زادروز تو» already
 * used: server/retention/twins.ts) */
export const ISLAMIC_REPUBLIC_OFFICE = /جمهوری اسلامی|سپاه|پاسدار|نیروی قدس|شورای نگهبان|مجلس خبرگان|رئیس‌جمهور ایران|روحانی|آیت‌الله|مرجع تقلید|خمینی|خامنه‌ای/

/** a political, official, military, royal or clerical role in the description */
export const POLITICAL_ROLE = new RegExp([
  ISLAMIC_REPUBLIC_OFFICE.source,
  'سیاست\\s*[\u200c]?\\s*مدار|سیاسی|دیپلمات|سفیر|وزیر|نخست|صدراعظم|رئیس|نماینده|استاندار|فرماندار|شهردار|والی|مقام|مسئول|مدیر دولتی',
  'نظامی|ارتش|سپهبد|سرلشکر|سرتیپ|سرهنگ|ژنرال|افسر|فرمانده|چریک|مبارز|انقلابی|ضدانقلاب|تروریست|جاسوس',
  'پادشاه|شاهزاده|شاه\\b|شهبانو|سلطان|امیر\\b|خان\\b|فرمانروا|حاکم|ولیعهد',
  'روحان|آخوند|آیت|مجتهد|مرجع|امام جمعه|امام\\b|مفتی|عالم دین|طلبه|حجت‌الاسلام|حجت\\s*الاسلام|رهبر',
].join('|'))

/** known mainly for culture, science, art or sport: preferred when several people share a day */
export const CULTURAL_ROLE = /بازیگر|کارگردان|فیلم|خواننده|آهنگساز|موسیقی|نوازنده|نویسنده|شاعر|مترجم|نقاش|مجسمه|معمار|عکاس|طراح|هنرمند|فیلسوف|دانشمند|ریاضی|فیزیک|شیمی|زیست|ستاره|پزشک|مهندس|زبان‌شناس|تاریخ‌دان|پژوهشگر|اقتصاددان|استاد|فوتبال|فوتسال|کشتی|ورزش|بسکتبال|والیبال|شطرنج|وزنه|تکواندو|جودو|بوکس|دوچرخه|اسکی|شمشیر|شنا|دو و میدانی|مربی|مجری|طنزپرداز|روزنامه‌نگار|ژورنالیست/

export const isPolitical = (about: string | undefined) => !!about && POLITICAL_ROLE.test(about)

export interface Describable { id: string; title: string; about?: string; importance: number }

/** The person a card may name among a day's births (the most notable first): the first of the known cultural or sports
 * roles, else the first with a known non-political description; null when there is none. A dossier's own birth entry
 * (a king, a prince) is a political figure by definition. */
export function cardTwin<T extends Describable>(births: readonly T[]): T | null {
  const ok = births.filter((b) => !b.id.startsWith('site:') && !!b.about && !isPolitical(b.about))
  return ok.find((b) => CULTURAL_ROLE.test(b.about!)) ?? ok[0] ?? null
}
