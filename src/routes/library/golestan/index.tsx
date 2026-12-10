import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { BookPage, summarise } from '../../../components/library/saadi/BookPage'
import { BOOK_HEADS } from '../../../data/library/saadi/heads'
import { bookPath } from '../../../data/library/saadi/paths'
import { loadLanding } from '../../../data/library/saadi/load'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/golestan/')({
  loader: async () => {
    const { index, opening } = await loadLanding('golestan')
    return { summary: summarise(index, opening) }
  },
  head: () => {
    const s = seo({ title: `${BOOK_HEADS.golestan.title} · کتابخانهٔ ادب پارسی`, description: BOOK_HEADS.golestan.description, path: bookPath('golestan'), image: '/media/library/og-golestan.jpg' })
    return libraryHead(s)
  },
  component: Landing,
})

function Landing() {
  return <BookPage summary={Route.useLoaderData().summary} />
}
