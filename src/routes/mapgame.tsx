import { createFileRoute } from '@tanstack/react-router'
import { MapGamePage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/mapgame')({
  head: () => seo({ title: 'نقشه‌بازی: استان‌های ایران را روی نقشه پیدا کن', description: 'ده پرسش: نام یک استان را می‌بینی و باید آن را روی نقشهٔ ایران بزنی. با نقشهٔ استان‌های سایت، با امتیاز در پایان؛ نقشه همان نقشهٔ صفحهٔ «ایران من» است.', path: '/mapgame' }),
  component: MapGamePage,
})
