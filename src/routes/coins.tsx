import { createFileRoute } from '@tanstack/react-router'
import { CoinsPage } from '../components/coins/CoinsPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/coins')({
  head: () => seo({
    title: 'سکه‌خانه: پول ایران از دریک تا ریال',
    description: 'سکه‌ها و واحدهای پول ایران به ترتیب زمان: دریک هخامنشی، درهم اشکانی و ساسانی، درهم سامانی، سکهٔ غازانی، عباسی، قران و ریال، با نقش و دوره.',
    path: '/coins',
  }),
  component: CoinsPage,
})
