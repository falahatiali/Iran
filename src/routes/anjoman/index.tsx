import { createFileRoute } from '@tanstack/react-router'
import { FeedPage, type FeedSearch } from '../../components/agora/FeedPage'
import { cleanTopic } from '../../lib/agora/rules'
import { seo } from '../../lib/seo'

const SCOPES = ['latest', 'hot', 'following', 'bookmarks', 'user', 'tag'] as const

/** «انجمن»: readers' short posts and answers about Iranian history. Not for search engines yet: it is made of readers' words. */
export const Route = createFileRoute('/anjoman/')({
  validateSearch: (s: Record<string, unknown>): FeedSearch => {
    const out: FeedSearch = {}
    if (typeof s.scope === 'string' && (SCOPES as readonly string[]).includes(s.scope) && s.scope !== 'latest') out.scope = s.scope as FeedSearch['scope']
    if (typeof s.tag === 'string' && s.tag.length <= 40) out.tag = s.tag
    if (typeof s.by === 'string' && /^[a-z0-9_]{2,24}$/.test(s.by)) out.by = s.by
    const about = cleanTopic(s.about)
    if (about) out.about = about
    return out
  },
  head: () => seo({
    title: 'انجمن: گفت‌وگوی خوانندگان دربارهٔ تاریخ ایران',
    description: 'جایی برای نوشتن، پرسیدن و پاسخ دادن دربارهٔ تاریخ ایران. کوتاه بنویس، منبع بیاور، مؤدب بمان.',
    path: '/anjoman', noindex: true,
  }),
  component: function Anjoman() {
    return <FeedPage search={Route.useSearch()} />
  },
})
