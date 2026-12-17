import { createFileRoute } from '@tanstack/react-router'
import { seo } from '../../../lib/seo'
import { MoshaerehLanding } from '../../../components/moshaereh/MoshaerehLanding'

export const Route = createFileRoute('/games/moshaereh/')({
  head: () => seo({
    title: 'مشاعرهٔ زنده آنلاین · حافظ، فردوسی و خیام',
    description: 'مشاعرهٔ آنلاین دو نفره و با ربات از گنجینهٔ بیش از ۱۸ هزار بیتِ اصیل حافظ، شاهنامه و خیام، با تایمر ۳۰ ثانیه‌ای و کارت اشتراک.',
    path: '/games/moshaereh',
    image: '/og/game/moshaereh.png',
  }),
  component: MoshaerehLanding,
})
