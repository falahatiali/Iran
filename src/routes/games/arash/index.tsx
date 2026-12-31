import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { ArashPage } from '../../../components/arash/ArashPage'

export const Route = createFileRoute('/games/arash/')({
  head: () => seo({
    title: 'آرش کمانگیر: بازی دفاع از بارو و تیرِ مرز',
    description: 'بر بارو بایست، کمان بکش و از مردم پشت دیوار نگهبانی کن؛ جانی که در راه نگه می‌داری، در پایان تیرِ مرز را دورتر می‌برد. بازی رایگان در مرورگر.',
    path: '/games/arash',
    schema: {
      '@type': ['VideoGame', 'WebApplication'],
      name: 'آرش کمانگیر',
      alternateName: ['Arash the Archer', 'Arash Kamangir'],
      applicationCategory: 'GameApplication',
      operatingSystem: 'Any',
      gamePlatform: 'Web browser',
      genre: 'Action',
      playMode: 'SinglePlayer',
    },
  }),
  component: ArashPage,
})
