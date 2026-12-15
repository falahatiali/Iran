import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { ogImage } from '../../../lib/og/card'
import { NardLanding } from '../../../components/nard/NardLanding'

export const Route = createFileRoute('/games/nard/')({
  head: () => seo({
    title: 'تخته‌نرد آنلاین: بازیِ بزرگمهر با دوست یا رایانه',
    description: 'داستان نرد و بازیِ آن به‌صورت آنلاین: لینک را برای دوستت بفرست، با حریفی تصادفی یا با رایانه بازی کن و در جدول امتیاز بالا برو.',
    path: '/games/nard',
    image: ogImage('game', 'nard'),
    schema: {
      '@type': ['VideoGame', 'WebApplication'],
      name: 'تخته‌نرد آنلاین',
      alternateName: ['نرد', 'Backgammon', 'Nard'],
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      gamePlatform: 'Web browser',
      genre: 'Board game',
      playMode: ['MultiPlayer', 'SinglePlayer'],
      numberOfPlayers: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2 },
    },
  }),
  component: NardLanding,
})
