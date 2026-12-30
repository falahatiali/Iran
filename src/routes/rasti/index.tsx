import { createFileRoute } from '@tanstack/react-router'
import { RastiPage } from '../../components/rasti/RastiView'
import { seo } from '../../lib/seo'

/** «راستش را بگو»: paste a famous sentence, see whether we have checked it (docs/rasti.md). */
export const Route = createFileRoute('/rasti/')({
  head: () => seo({
    title: 'راستش را بگو: این جمله از کیست؟ جمله‌های مشهور را وارسی کن',
    description: 'جملهٔ مشهوری را که به کوروش، داریوش، فردوسی، سعدی یا مولوی نسبت می‌دهند بچسبان؛ ببین منبعش کجاست، کدام‌اش درست است و کدام سندی پیدا نشد.',
    path: '/rasti',
  }),
  component: RastiPage,
})
