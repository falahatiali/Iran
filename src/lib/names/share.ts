/* The share cards of a name: the three sizes, their addresses and file names, and the one link a share carries.
 * The link is the name's own page (its og:image is the 1200×630 card); `utm_medium` tells how it was shared. */
import { SHARE_SIZES, type ShareSize } from '../og/nameCard'
import { ogImage } from '../og/card'
import { SITE_URL } from '../seo'
import { namePath } from './labels'

export type ShareMedium = 'web_share' | 'copy' | 'telegram' | 'image'
export type ShareSizeId = ShareSize['id']

export const sizeById = (id: ShareSizeId): ShareSize => SHARE_SIZES.find((s) => s.id === id)!
export const cardUrl = (slug: string, size: ShareSize) => ogImage(size.kind, slug)
export const cardFile = (slug: string, size: ShareSize) => `iiraan-name-${slug}-${size.w}x${size.h}.jpg`
export const sharedLink = (slug: string, medium: ShareMedium) => `${SITE_URL}${namePath(slug)}?utm_source=name_share&utm_medium=${medium}`
