import { createFileRoute, notFound } from '@tanstack/react-router'
import { PassportShare } from '../../../components/passport/PassportShare'
import { dynastyCount } from '../../../lib/passport/catalog'
import { parseShareCount, passportSharePath } from '../../../lib/passport/share'
import { ogImage } from '../../../lib/og/card'
import { fa } from '../../../lib/format'
import { seo } from '../../../lib/seo'
import { getPassportCatalog } from '../../../server/passportApi'

/** A shared passport: only the count is in the link (and on its card). Not for search engines. */
export const Route = createFileRoute('/passport/s/$n')({
  loader: async ({ params }) => {
    const catalog = await getPassportCatalog()
    const total = dynastyCount(catalog)
    const have = parseShareCount(params.n, total)
    if (have === null) throw notFound()
    return { have, total }
  },
  head: ({ loaderData: d }) => d ? seo({
    title: `${fa(d.have)} مُهر از ${fa(d.total)} در گذرنامهٔ تاریخ ایران`,
    description: `یک خواننده تا امروز ${fa(d.have)} مُهر از ${fa(d.total)} دودمان تاریخ ایران را در گذرنامه‌اش دارد. گذرنامهٔ خودت را بساز: هر دودمانی که بخوانی، یک مُهر.`,
    path: passportSharePath(d.have),
    image: ogImage('passport', d.have),
    noindex: true,
  }) : {},
  component: function SharedPassport() {
    const { have, total } = Route.useLoaderData()
    return <PassportShare have={have} total={total} />
  },
})
