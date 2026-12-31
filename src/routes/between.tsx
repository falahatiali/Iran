import { createFileRoute } from '@tanstack/react-router'
import { BetweenPage } from '../components/between/BetweenPage'
import { parseBetween } from '../lib/between/model'
import { seo } from '../lib/seo'

/** «میان من و تو»: halfway between two towns, in a straight line (docs/between.md). */
export const Route = createFileRoute('/between')({
  validateSearch: parseBetween,
  head: () => seo({
    title: 'میان من و تو: وسطِ راهِ دو شهر ایران کجاست؟',
    description: 'دو شهر یا روستای ایران را بنویس تا فاصلهٔ مستقیمشان، نقطهٔ میانه و نزدیک‌ترین شهر به آن نقطه را ببینی؛ پیوند را می‌شود فرستاد و چیزی ذخیره نمی‌شود.',
    path: '/between',
  }),
  component: function BetweenRoute() { const { a, b } = Route.useSearch(); return <BetweenPage a={a} b={b} /> },
})
