import { createFileRoute } from '@tanstack/react-router'
import { DuelPage } from '../../components/duel/DuelPage'
import { seo } from '../../lib/seo'

/** «دوئل دوستان»: start a duel (docs/duel.md). */
export const Route = createFileRoute('/duel/')({
  head: () => seo({
    title: 'دوئل دوستان: پنج پرسش تاریخ ایران در شصت ثانیه',
    description: 'پنج پرسش از تاریخ، استان‌ها و میراث ایران را در شصت ثانیه جواب بده، بعد پیوند را برای دوستانت بفرست تا همان پرسش‌ها را بگیرند. ببین چه کسی می‌برد.',
    path: '/duel',
  }),
  component: () => <DuelPage />,
})
