/* «خانه و حریم»: the parts of a rich courtyard house and four walks through it, written only from two articles of the
 * Encyclopaedia Iranica that the owner read: A = Djamalzadeh, «ANDARUN» (II/1, p. 11, 1985) and B = Roaf, «BĀDGĪR»
 * (III/4, pp. 368-370, 1988). Every sentence below says what one of them says, in our words; a part or a custom they do
 * not give is not here. The plan is a simplified drawing: the articles do not give where the parts stand to each other. */

export type Cite = 'A' | 'B'
export const SOURCES: Record<Cite, { short: string; full: string; url: string }> = {
  A: { short: 'جمال‌زاده، «اندرون»', full: 'Mohammad Ali Djamalzadeh, «ANDARUN», Encyclopaedia Iranica, vol. II, fasc. 1, p. 11 (۱۵ دسامبر ۱۹۸۵)', url: 'https://www.iranicaonline.org/articles/andarun/' },
  B: { short: 'رُف، «بادگیر»', full: 'Susan Roaf, «BĀDGĪR», Encyclopaedia Iranica, vol. III, fasc. 4, pp. 368-370 (۱۵ دسامبر ۱۹۸۸)', url: 'https://www.iranicaonline.org/articles/badgir-traditional-structure-for-passive-air-conditioning/' },
}
export const PLAN_LABEL = 'طرح ساده‌شدهٔ یک خانهٔ اعیانی حیاط‌دار، نه نقشهٔ دقیق یک خانهٔ خاص'

export type PartId = 'wall' | 'dalan' | 'court' | 'biruni' | 'curtain' | 'andarun' | 'service' | 'badgir' | 'summer'
export interface Part { id: PartId; name: string; says: string; cite: Cite; /** x, y, width, height on the 400 by 300 plan */ box: [number, number, number, number] }

export const PARTS: readonly Part[] = [
  { id: 'wall', name: 'دیوار بلند و در', says: 'دیوارهای بلند و استوار به بیرون رو داشت؛ از دری می‌گذشتی تا به دالانی باریک برسی.', cite: 'A', box: [10, 120, 36, 60] },
  { id: 'dalan', name: 'دالان', says: 'گذرگاهی باریک پشت در؛ از آن به یکی از چند حیاط بزرگ می‌رسیدی.', cite: 'A', box: [46, 140, 64, 20] },
  { id: 'court', name: 'حیاط با باغچه و حوض', says: 'حیاطی بزرگ با درخت میوه، بوته و گل، و اغلب حوض و فواره.', cite: 'A', box: [110, 90, 120, 120] },
  { id: 'biruni', name: 'بیرونی', says: 'اتاق‌های همگانی خانه، که بیشتر برای مردان بود؛ ساده‌تر از اندرونی.', cite: 'A', box: [110, 20, 120, 60] },
  { id: 'curtain', name: 'پردهٔ درِ اندرونی', says: 'ورودی اندرونی گاه جز پرده‌ای ضخیم از کرباس نبود؛ در خانه‌های بسیار ثروتمند خواجگان نگهبانی می‌دادند.', cite: 'A', box: [230, 140, 20, 20] },
  { id: 'andarun', name: 'اندرونی', says: 'مجموعه‌ای از اتاق برای پذیرایی، خواب و کارهای روزانه، با فرش و پشتی؛ جای زنان خانواده، دایه و کنیزان، و کودکان تا بلوغ.', cite: 'A', box: [250, 90, 140, 120] },
  { id: 'service', name: 'مطبخ، انبار و اتاق آذوقه', says: 'آشپزخانه، اتاق آذوقه و انبارها در اندرونی بودند.', cite: 'A', box: [250, 220, 140, 70] },
  { id: 'badgir', name: 'بادگیر', says: 'برجی آجری بالای بام که باد را می‌گیرد و پایین می‌فرستد تا اتاق‌های زیر را خنک و هواگیر کند؛ بیشتر در خانه‌های نواحی گرم و خشک.', cite: 'B', box: [150, 215, 30, 30] },
  { id: 'summer', name: 'اتاق تابستانی و زیرزمین', says: 'اتاق‌های نشیمن تابستانی در طبقهٔ هم‌کف و زیرزمین را بادگیر خنک می‌کرد؛ بعدازظهر و شب تابستان در زیرزمین‌ها می‌خوابیدند.', cite: 'B', box: [110, 215, 120, 75] },
]
export const part = (id: PartId): Part => PARTS.find((p) => p.id === id)!

export type Mark = 'open' | 'closed' | 'unknown'
export interface Step { part: PartId; text: string; cite: Cite; mark: Mark }
export interface Walk { id: string; who: string; line: string; steps: readonly Step[]; closed: readonly PartId[]; unknown?: string }

export const WALKS: readonly Walk[] = [
  { id: 'owner', who: 'صاحب‌خانه (مرد خانواده)', line: 'از در تا اندرونی؛ از منبع برمی‌آید که نزدیکان می‌توانستند به اندرونی بروند.', closed: [],
    steps: [
      { part: 'wall', text: 'از دری در دیوار بلند خانه وارد می‌شود.', cite: 'A', mark: 'open' },
      { part: 'dalan', text: 'از دالان باریک می‌گذرد.', cite: 'A', mark: 'open' },
      { part: 'court', text: 'به حیاط بزرگ با باغچه و حوض می‌رسد.', cite: 'A', mark: 'open' },
      { part: 'biruni', text: 'به بیرونی می‌رود: اتاق‌های همگانی خانه، که بیشتر برای مردان بود.', cite: 'A', mark: 'open' },
      { part: 'curtain', text: 'به اندرونی که می‌رود، از پردهٔ در یا نگهبان می‌گذرد.', cite: 'A', mark: 'open' },
      { part: 'andarun', text: 'در اندرونی راه دارد: تنها مردانِ غیرنزدیک بودند که راه نداشتند.', cite: 'A', mark: 'open' },
      { part: 'summer', text: 'در تابستان اتاق‌های خنکِ هم‌کف و زیرزمین را بادگیر هوا می‌داد (در خانه‌های نواحی گرم).', cite: 'B', mark: 'open' },
    ] },
  { id: 'guest-m', who: 'مهمان مرد (غیرخویشاوند)', line: 'تا بیرونی؛ اندرونی به روی او بسته بود.', closed: ['curtain', 'andarun', 'service'],
    steps: [
      { part: 'wall', text: 'از در دیوار بلند وارد می‌شود.', cite: 'A', mark: 'open' },
      { part: 'dalan', text: 'از دالان به حیاط می‌رسد.', cite: 'A', mark: 'open' },
      { part: 'biruni', text: 'به بیرونی راه می‌یابد، اتاق‌های همگانی که بیشتر برای مردان بود (این‌که مهمان را آن‌جا می‌پذیرفتند خوانش ماست از واژهٔ «همگانی»).', cite: 'A', mark: 'open' },
      { part: 'curtain', text: 'پردهٔ درِ اندرونی مرز اوست: مردانِ غیرنزدیک به اندرونی راه نداشتند.', cite: 'A', mark: 'closed' },
      { part: 'andarun', text: 'حتی پزشک، زن بیمار را از پشت پرده درمان می‌کرد.', cite: 'A', mark: 'closed' },
    ] },
  { id: 'stranger', who: 'غریبه در کوچه', line: 'تنها دیوار و در را می‌بیند.', closed: ['dalan', 'court', 'biruni', 'curtain', 'andarun', 'service', 'summer'],
    unknown: 'از دو مقاله برنمی‌آید غریبه تا کجا می‌توانست پیش برود؛ پس این‌جا چیزی نمی‌گوییم جز آنچه از بیرون دیده می‌شد.',
    steps: [
      { part: 'wall', text: 'دیوارهای بلند و استوار، رو به بیرون، و در.', cite: 'A', mark: 'open' },
      { part: 'dalan', text: 'آنچه پشت در بود از کوچه دیده نمی‌شد؛ مردانِ غیرنزدیک به اندرونی راه نداشتند.', cite: 'A', mark: 'closed' },
    ] },
  { id: 'guest-w', who: 'مهمان زن', line: 'در اندرونی پذیرفته می‌شد: به‌هنگام زایمان، عروسی، سوگ و بازگشت از زیارت.', closed: [],
    steps: [
      { part: 'curtain', text: 'مهمان زن از ورودی اندرونی، پرده یا نگهبان، می‌گذرد.', cite: 'A', mark: 'open' },
      { part: 'andarun', text: 'در اتاق‌های پذیرایی اندرونی، با فرش و پشتی، زنان در زایمان، عروسی، سوگ و بازگشت از زیارت دیدار می‌شدند.', cite: 'A', mark: 'open' },
      { part: 'service', text: 'مطبخ و انبارها هم در همین بخش بود.', cite: 'A', mark: 'open' },
    ] },
]

export const HONEST = 'این دو مقاله خانهٔ اعیانی را وصف می‌کنند: زمین‌دار و بازرگان ثروتمند. مقالهٔ «اندرون» خودش می‌گوید این جدایی دو قلمرو بود و در آن خواجگان نگهبانی می‌دادند و زنان از دیدار مردان بیگانه کنار بودند؛ پس برای کسانی که در این خانه می‌زیستند (کنیز، دایه، خدمتکار، زن و کودک) زندگی برابر نبود. مقالهٔ «بادگیر» نیز می‌گوید بادگیر بیشتر در نواحی گرم و خشک، به‌ویژه جنوب کویر مرکزی، ساخته می‌شد. دربارهٔ خانهٔ مردم کم‌بضاعت و دیگر اقلیم‌ها در این دو مقاله چیزی نیست و ما نمی‌نویسیم؛ پس این صفحه را نباید «خانهٔ ایرانی» همه‌جا و همه‌کس خواند.'
export const BOYS = 'پسران حدود دوازده تا شانزده‌ساله میان اندرونی و بیرونی پیام می‌بردند (A).'
export const NAMES = 'در جاهایی اندرونی را «حرم» یا «حرم‌سرا» می‌گفتند؛ در شاهنامه «شبستان» یا «مشکو» آمده است (A).'
