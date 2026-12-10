import { createFileRoute } from '@tanstack/react-router'
import { QuizPage } from '../components/retention/QuizPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/quiz')({
  head: () => seo({
    title: 'آزمونک روز: تاریخ ایران',
    description: 'هر روز یک پرسش از رویدادی منبع‌دار در تاریخ ایران. سالش را حدس بزن، پاسخ و منبعش را ببین و شمار روزهای پیاپی‌ات را نگه دار.',
    path: '/quiz',
  }),
  component: QuizPage,
})
