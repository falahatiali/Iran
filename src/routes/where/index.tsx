import { createFileRoute } from '@tanstack/react-router'
import { WherePage } from '../../components/where/WherePage'
import { seo } from '../../lib/seo'

/** «کجای ایران؟»: today's puzzle (docs/where.md). The day is read in the browser, so this page is the same file every day. */
export const Route = createFileRoute('/where/')({
  head: () => seo({
    title: 'کجای ایران؟ بازی روزانهٔ استان‌های ایران',
    description: 'هر روز شکل یک استان ایران، بدون نام. پنج حدس داری؛ بعد از هر حدس فاصله، جهت و یک سرنخ تازه می‌بینی. نتیجه را با مربع‌های رنگی برای دوستانت بفرست.',
    path: '/where',
  }),
  component: () => <WherePage />,
})
