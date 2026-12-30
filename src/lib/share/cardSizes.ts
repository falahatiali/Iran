/* The four sizes every shareable card is offered in: a story, a post, a square and the wide link preview.
 * One list, so a card feature (the seen-Iran map, the four corners…) and the share buttons agree on it. */
export const CARD_SIZES = {
  story: { w: 1080, h: 1920, label: 'استوری' },
  post: { w: 1080, h: 1350, label: 'پست' },
  square: { w: 1080, h: 1080, label: 'چهارگوش' },
  wide: { w: 1200, h: 630, label: 'افقی' },
} as const
export type CardSizeKey = keyof typeof CARD_SIZES
export const isCardSize = (s: unknown): s is CardSizeKey => typeof s === 'string' && Object.hasOwn(CARD_SIZES, s)
