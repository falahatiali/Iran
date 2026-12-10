/* The passport's share link and text. Only a count travels: never which pages, never who. Pure. */
import { fa } from '../format'

export const passportSharePath = (have: number) => `/passport/s/${Math.max(0, Math.round(have))}`

export const passportShareText = (have: number, total: number) =>
  have > 0
    ? `گذرنامهٔ تاریخ ایران من: ${fa(have)} مُهر از ${fa(total)} دودمان. تو چند مُهر داری؟`
    : 'گذرنامهٔ تاریخ ایران: هر دودمانی که بخوانی، یک مُهر. تو چند مُهر داری؟'

/** the count in a share link, or null when it is not one the site could have produced */
export function parseShareCount(raw: unknown, total: number): number | null {
  const s = String(raw ?? '')
  if (!/^(0|[1-9]\d{0,2})$/.test(s)) return null
  const v = Number(s)
  return v <= total ? v : null
}
