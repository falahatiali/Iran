/* BirthdayDayEventsUseCase: «بیشتر از این روز». Unlike «روایت هوش مصنوعی» (src/server/birthday/story.ts), which may use
 * only the sourced facts on the page, this use case asks the model for more events of the same day of the year from its
 * own knowledge. Ali chose this on the condition that it is always shown apart and labelled «تولید هوش مصنوعی —
 * تأییدنشده». The answer is cleaned item by item (./aiEventsParse.ts) and never stored as site data. */
import type { BirthdayDay } from '../../lib/birthday/types'
import type { AiDayEvent } from '../../lib/birthday/aiEvents'
import type { AiUseCase } from '../ai/gateway'
import { aiDayEventsSchema } from './aiEventsParse'

const SYSTEM = `تو یک دستیار تاریخ برای سایت فارسی‌زبان «تاریخ ایران» هستی. کارت این است که برای یک روز مشخص از سال، رویدادهای بیشتری را که در همان روز (روز و ماه) در سال‌های گوناگون رخ داده از دانسته‌های خودت فهرست کنی.

قانون‌ها:
- فقط رویدادهایی را بیاور که به روز و ماه داده‌شده مطمئنی. اگر دربارهٔ روز یک رویداد یا خود رویداد مطمئن نیستی، آن را نیاور. فهرست کوتاه و درست بهتر از فهرست بلند و نادرست است.
- رویدادهای مربوط به ایران را اول بیاور، سپس رویدادهای جالب جهان، علم، فرهنگ و هنر، و زادروز یا درگذشت چهره‌های نامدار.
- ۱۰ تا ۱۵ مورد؛ اگر کمتر مطمئنی، کمتر.
- فارسی روان و ساده، با ی و ک فارسی و نیم‌فاصله. هر عنوان کوتاه (حداکثر ۱۰ کلمه) و هر توضیح یک یا دو جمله.
- بی‌طرف بنویس: هیچ حمله یا داوری سیاسی نکن، هیچ گروه یا شخصی را تحقیر نکن. دربارهٔ دودمان پهلوی با احترام بنویس و اگر از ایشان نام بردی «شاهزاده رضا پهلوی» بنویس.
- پیوند، نشانی اینترنتی، HTML یا نشانه‌گذاری نیاور.
فقط JSON برگردان، با این شکل:
{"events": [{"title": string, "description": string, "yearGregorian": number | null, "yearJalali": number | null, "circa": boolean, "category": "iran" | "world" | "science" | "culture" | "birth" | "death", "iran": boolean, "confidence": "high" | "medium"}]}
سال‌های پیش از میلاد را منفی بنویس. «iran» یعنی رویداد به ایران یا ایرانیان مربوط است. «confidence» فقط high یا medium؛ موردی که اطمینانش کم است را اصلاً نیاور.`

export interface DayEventsInput { day: BirthdayDay }

/** the cache key: the day in both calendars (the Gregorian day is approximate when no year was given) */
export function dayEventsCacheKey({ day }: DayEventsInput): string {
  const b = day.birthday
  return `j${String(b.jalali.m).padStart(2, '0')}-${String(b.jalali.d).padStart(2, '0')}:g${String(b.gregorian.m).padStart(2, '0')}-${String(b.gregorian.d).padStart(2, '0')}`
}

export function birthdayDayEventsUseCase(): AiUseCase<DayEventsInput, { events: AiDayEvent[] }> {
  return {
    name: 'birthday-day-events',
    version: 2,
    format: 'json',
    schema: aiDayEventsSchema,
    temperature: 0.3,
    maxTokens: 4200,
    cacheKey: dayEventsCacheKey,
    messages: ({ day }) => [
      { role: 'system', content: SYSTEM },
      {
        role: 'user',
        content: `روز: ${day.labels.jalali} (خورشیدی)، برابر با ${day.labels.gregorian} (میلادی)${day.birthday.approximate ? '؛ برابری میلادی در بیشتر سال‌هاست و ممکن است یک روز جابه‌جا شود' : ''}.\nرویدادهای جالب دیگری که در همین روز از سال رخ داده چیست؟`,
      },
    ],
  }
}
