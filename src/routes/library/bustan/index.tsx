import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../components/library/head'
import { BookPage, summarise } from '../../../components/library/saadi/BookPage'
import { BOOK_HEADS } from '../../../data/library/saadi/heads'
import { bookPath } from '../../../data/library/saadi/paths'
import { loadLanding } from '../../../data/library/saadi/load'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/library/bustan/')({
  loader: async () => {
    const { index, opening } = await loadLanding('bustan')
    return { summary: summarise(index, opening) }
  },
  head: () => {
    const s = seo({ title: `${BOOK_HEADS.bustan.title} · کتابخانهٔ ادب پارسی`, description: BOOK_HEADS.bustan.description, path: bookPath('bustan'), image: '/media/library/og-bustan.jpg' })
    return libraryHead(s)
  },
  component: Landing,
})

function Landing() {
  return <BookPage summary={Route.useLoaderData().summary} />
}
