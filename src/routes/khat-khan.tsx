import { createFileRoute } from '@tanstack/react-router'
import { KhatPage, type KhatItem } from '../components/khat/KhatPage'
import { GHAZALS_USED, imageOf, LINES, verseOf } from '../data/khat-khan/lines'
import { divan } from '../data/library/hafez/repository'
import { ghazalPath } from '../data/library/hafez/paths'
import { seo } from '../lib/seo'

/** «خط‌خوان»: one real manuscript line a day; the answer is read from the site's own Divan of Hafez (docs/khat-khan.md). */
export const Route = createFileRoute('/khat-khan')({
  loader: async (): Promise<{ items: KhatItem[] }> => {
    const g = new Map(await Promise.all(GHAZALS_USED.map(async (n) => [n, await divan.ghazal(n)] as const)))
    const items = LINES.flatMap((l) => {
      const gh = g.get(l.ghazal)
      const verse = gh ? verseOf(gh, l) : undefined
      return verse ? [{ id: l.id, verse, level: l.level, image: imageOf(l.id), href: ghazalPath(l.ghazal) }] : []
    })
    return { items }
  },
  head: () => seo({
    title: 'خط‌خوان: روزی یک خط از نسخهٔ خطی قدیمی را بخوان',
    description: 'هر روز یک خط واقعی از یک نسخهٔ خطی نستعلیق از دیوان حافظ. می‌خوانی و می‌نویسی، درستی‌اش را می‌بینی و متن امروزی را کنارش می‌گذاری.',
    path: '/khat-khan',
  }),
  component: function KhatRoute() { return <KhatPage items={Route.useLoaderData().items} /> },
})
