import { createFileRoute } from '@tanstack/react-router'
import { MapGamePage } from '../components/play/mapgame/MapGame'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/mapgame')({
  head: () => seo({ title: 'نقشه‌بازی: استان‌ها و شهرهای ایران را روی نقشه پیدا کن', description: 'ده پرسش: نام استان، شهرستان یا شهر را می‌بینی و باید آن را روی نقشه بزنی، با امتیاز در پایان. یا روی نقشه بگرد و شهرستان‌ها و شهرهای ایران را ببین.', path: '/mapgame' }),
  component: MapGamePage,
})
