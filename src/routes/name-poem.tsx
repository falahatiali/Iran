import { createFileRoute } from '@tanstack/react-router'
import { NamePoemPage } from '../components/namePoem/NamePoemPage'
import { parseNamePoem } from '../lib/namePoem/model'
import { seo } from '../lib/seo'

/** «شعر پنهان در نام تو»: an acrostic of Hafez openings for a name (docs/name-poem.md). */
export const Route = createFileRoute('/name-poem')({
  validateSearch: parseNamePoem,
  head: () => seo({
    title: 'شعر پنهان در نام تو: هر حرف، یک آغاز غزل از حافظ',
    description: 'نامت را بنویس تا برای هر حرفش مصراع نخست غزلی از دیوان حافظ بیاید، دست‌نخورده و با شمارهٔ غزل؛ پیوند را می‌شود فرستاد و چیزی ذخیره نمی‌شود.',
    path: '/name-poem',
  }),
  component: function NamePoemRoute() { const { n, r } = Route.useSearch(); return <NamePoemPage n={n} r={r} /> },
})
