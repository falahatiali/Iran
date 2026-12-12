/* The cities of the world clocks: where Iranians live, work and trade. Each is an IANA time zone, so daylight-saving
 * time is the browser's, never ours. */
export interface City { id: string; name: string; country: string; tz: string }

/** Tehran is the anchor of the page (the Iranian date is Tehran's); the ten below it are the strip */
export const TEHRAN: City = { id: 'tehran', name: 'تهران', country: 'ایران', tz: 'Asia/Tehran' }

export const CITIES: readonly City[] = [
  { id: 'los-angeles', name: 'لس‌آنجلس', country: 'آمریکا', tz: 'America/Los_Angeles' },
  { id: 'toronto', name: 'تورنتو', country: 'کانادا', tz: 'America/Toronto' },
  { id: 'new-york', name: 'نیویورک', country: 'آمریکا', tz: 'America/New_York' },
  { id: 'london', name: 'لندن', country: 'بریتانیا', tz: 'Europe/London' },
  { id: 'paris', name: 'پاریس', country: 'فرانسه', tz: 'Europe/Paris' },
  { id: 'berlin', name: 'برلین', country: 'آلمان', tz: 'Europe/Berlin' },
  { id: 'istanbul', name: 'استانبول', country: 'ترکیه', tz: 'Europe/Istanbul' },
  { id: 'dubai', name: 'دبی', country: 'امارات', tz: 'Asia/Dubai' },
  { id: 'beijing', name: 'پکن', country: 'چین', tz: 'Asia/Shanghai' },
  { id: 'tokyo', name: 'توکیو', country: 'ژاپن', tz: 'Asia/Tokyo' },
]
