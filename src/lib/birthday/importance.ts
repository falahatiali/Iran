/* How high a dated item sits on a birthday's lists. A dossier entry of this site was chosen and sourced by hand, so it
 * starts high; a Wikidata item counts by how many Wikipedia editions have an article on it (its reach). Sport results,
 * festivals of the year and media rows are true but small: they go to the bottom whatever their reach. Pure. */

/** titles of small news: a match, a cup, a film festival edition, a TV row */
export const TRIVIA = /جنجال|فوتبال|والیبال|بسکتبال|بدمینتون|فوتسال|سوپر ?جام|جام حذفی|فینال|مسابقه|مسابقات|جشنواره|بازی‌های آسیایی|لیگ برتر/

export type ItemOrigin = { from: 'site'; sources: number } | { from: 'wikidata'; links: number }

export function importance(title: string, o: ItemOrigin): number {
  const base = o.from === 'site' ? 70 + 10 * Math.min(o.sources, 3) : o.links
  return TRIVIA.test(title) ? Math.min(base, 1) : base
}
