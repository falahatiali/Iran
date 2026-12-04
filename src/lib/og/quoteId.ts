import { hash } from '../daily/pick'

/** Stable id of a quote card: the king and a hash of the quoted (original-language) text. */
export const quoteId = (slug: string, q: { text: string }) => `${slug}-${hash(q.text).toString(36)}`
