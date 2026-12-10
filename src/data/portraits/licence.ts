/* What counts as a free portrait, and how a credit is kept. Pure: shared by scripts/portraits.ts, the page and the tests. */

export interface Portrait { licence: string; licenceUrl?: string; author: string; source: string }

/** CC0, public domain, CC BY and CC BY-SA, in any version; nothing else (not NC, ND, GFDL-only or fair use) */
export const FREE_LICENCE = /^(CC0|Public domain|PD[ -]|CC[ -]BY(?:[ -]SA)? \d)/i

/** Commons gives the author and licence as HTML; keep the words */
export function plainText(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/\s+/g, ' ').trim()
}

export const isFree = (licence: string) => FREE_LICENCE.test(licence) && !/\b(NC|ND)\b|GFDL|fair use|non-free/i.test(licence)
