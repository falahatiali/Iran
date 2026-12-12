import { createFileRoute } from '@tanstack/react-router'
import { InscriptionsIndex } from '../../components/inscriptions/InscriptionPages'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/inscriptions/')({
  head: () => seo({
    title: 'سنگ‌نبشته‌ها: سندهای نوشتهٔ ایران باستان',
    description: 'ده نوشتهٔ بزرگ ایران باستان بر سنگ و گل، از بیستون و استوانهٔ کوروش تا کعبهٔ زردشت: کجا، کی، به دست کی، به چه زبان، و چه می‌گوید، با مرجع علمی.',
    path: '/inscriptions',
  }),
  component: InscriptionsIndex,
})
