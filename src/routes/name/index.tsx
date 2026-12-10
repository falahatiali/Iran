import { composeDescription, firstFitting } from '../../lib/metaDescription'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { NameHome } from '../../components/names/NameHome'
import { seo } from '../../lib/seo'
import { fa } from '../../lib/format'
import { MAX_NAME_LENGTH } from '../../lib/names/match'
import { NAME_COVER, NAME_HOME } from '../../lib/names/labels'
import { getNameIndex, lookupName } from '../../server/namesApi'

type Search = { q?: string }

/** «نام تو در تاریخ». A typed name lives only in the address the reader chose to open; it is never stored. */
export const Route = createFileRoute('/name/')({
  validateSearch: (s: Record<string, unknown>): Search =>
    typeof s.q === 'string' && s.q.trim() ? { q: s.q.slice(0, MAX_NAME_LENGTH * 2) } : {},
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [index, found] = await Promise.all([getNameIndex(), deps.q ? lookupName({ data: { q: deps.q } }) : Promise.resolve(null)])
    if (found && 'slug' in found) throw redirect({ to: '/name/$slug', params: { slug: found.slug } })
    return { index, unknown: found, q: deps.q }
  },
  head: ({ loaderData }) => seo({
    title: 'نام تو در تاریخ: معنا و ریشهٔ نام‌های ایرانی',
    description: composeDescription(
      'نامت را بنویس و ببین چه معنایی دارد، از کدام زبان کهن ایرانی آمده و چه کسانی در تاریخ ایران هم‌نام تو بوده‌اند.',
      { fill: firstFitting(`${fa(loaderData?.index.length ?? 0)} نام، هر کدام با منبع.`) },
    ),
    path: NAME_HOME,
    image: NAME_COVER,
    noindex: !!loaderData?.q,
  }),
  component: function NameIndexPage() {
    const { index, unknown, q } = Route.useLoaderData()
    return <NameHome index={index} unknown={unknown} q={q} />
  },
})
