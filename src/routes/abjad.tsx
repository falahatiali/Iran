import { createFileRoute } from '@tanstack/react-router'
import { AbjadPage } from '../components/abjad/AbjadPage'
import { parseAbjad } from '../lib/abjad/model'
import { seo } from '../lib/seo'

/** «ابجدیار»: abjad values of a name or line, and a chronogram check (docs/abjad.md). */
export const Route = createFileRoute('/abjad')({
  validateSearch: parseAbjad,
  head: () => seo({
    title: 'ابجدیار: ارزش عددی نام و مصراع در حساب ابجد',
    description: 'نام یا مصراعی بنویس تا ارزش هر حرفش و جمع کل را در حساب ابجد ببینی و مادّه‌تاریخ را با سال بسنجی؛ جدول و مثال‌ها از ایرانیکاست.',
    path: '/abjad',
  }),
  component: function AbjadRoute() { const { t, y } = Route.useSearch(); return <AbjadPage t={t} y={y} /> },
})
