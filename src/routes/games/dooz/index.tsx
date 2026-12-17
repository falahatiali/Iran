import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { MorrisLanding } from '../../../components/morris/MorrisLanding'

export const Route = createFileRoute('/games/dooz/')({
  head: () => seo({
    title: 'دوز دوازده‌سنگه آنلاین · بازی کهن ایرانی',
    description: 'بازی کهنِ ایرانی دوز دوازده‌سنگه با ۲۴ گره، ۲۰ خط دوز و خط‌های مورب: همین الان بدون ورود با ربات بازی کن یا با لینک دعوت آنلاین با دوستت بنشین.',
    path: '/games/dooz',
    image: '/og/game/dooz.png',
  }),
  component: MorrisLanding,
})
