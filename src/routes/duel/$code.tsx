import { createFileRoute, notFound } from '@tanstack/react-router'
import { DuelPage } from '../../components/duel/DuelPage'
import { DUEL_CODE, duelImagePath, duelPagePath } from '../../lib/duel/model'
import { seo, SITE_URL } from '../../lib/seo'

/** One duel: a friend's invitation before playing, the table after. Its link preview is the duel's card. One per
 * duel, so out of search and never prerendered; the duel itself is read in the browser. */
export const Route = createFileRoute('/duel/$code')({
  loader: ({ params }) => {
    if (!DUEL_CODE.test(params.code)) throw notFound()
    return { code: params.code }
  },
  head: ({ loaderData }) => (loaderData ? seo({
    title: 'تو را به دوئل تاریخ ایران دعوت کرده‌اند',
    description: 'پنج پرسش از تاریخ، استان‌ها و میراث ایران در شصت ثانیه؛ همان پرسش‌هایی که دوستت جواب داده. می‌توانی او را ببری؟',
    path: duelPagePath(loaderData.code), image: SITE_URL + duelImagePath(loaderData.code, 'wide', 0), noindex: true,
  }) : {}),
  component: function DuelRoute() {
    const { code } = Route.useLoaderData()
    return <DuelPage key={code} code={code} />
  },
})
