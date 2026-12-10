import { createFileRoute, notFound } from '@tanstack/react-router'
import { BirthdayExperience } from '../../components/birthday/BirthdayExperience'
import { BirthdayHero } from '../../components/birthday/BirthdayHero'
import { parseKey } from '../../lib/birthday/date'
import { birthdayPath } from '../../lib/birthday/share'
import { composeDescription, firstFitting, listFitting } from '../../lib/metaDescription'
import { seo } from '../../lib/seo'
import { getBirthdayDay } from '../../server/birthdayApi'

/** One day of the year (Solar Hijri MM-DD), the page a shared birthday opens. No year: it is never in the link. */
export const Route = createFileRoute('/birthday/$md')({
  loader: async ({ params }) => {
    const md = parseKey(params.md)
    if (!md) throw notFound()
    const day = await getBirthdayDay({ data: { birthday: { calendar: 'jalali', ...md } } })
    if (!day) throw notFound()
    return day
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const d = loaderData
    const exact = d.history.match === 'exact' ? d.history.entries.map((e) => e.title) : []
    const festival = d.festivals[0]
    const born = d.notables.births[0]
    return seo({
      title: `${d.labels.jalali} در تاریخ ایران`,
      description: composeDescription(
        `زادروز ${d.labels.jalali} (${d.labels.gregorian}) در تاریخ ایران.`,
        festival ? listFitting('در همین روز: ', d.festivals.map((f) => f.name)) : listFitting('در چنین روزی: ', exact),
        d.month
          ? firstFitting(`رویدادهای چنین روزی، معنای ماه ${d.month.name} و جشن‌های نزدیک آن، با منبع.`, `با معنای ماه ${d.month.name} و جشن‌های نزدیک، با منبع.`)
          : 'رویدادهای چنین روزی و جشن‌های نزدیک آن، با منبع.',
        festival && { fill: `${festival.name}: ${festival.tagline}` },
        festival && { fill: listFitting('در چنین روزی: ', exact) },
        born && { fill: firstFitting(born.about && `${born.name}، ${born.about}، در چنین روزی زاده شد.`, `${born.name} در چنین روزی زاده شد.`) },
      ),
      path: birthdayPath(params.md),
      image: `/og/birthday/${params.md}.jpg`,
      // only days with something of their own are for search engines; the rest show the nearest days
      noindex: d.history.match !== 'exact' && d.festivals.length === 0,
    })
  },
  component: function BirthdayDayPage() {
    const day = Route.useLoaderData()
    return <BirthdayExperience initial={day} intro={<BirthdayHero title={`${day.labels.jalali} در تاریخ ایران`} lead={`زادروز تو هم ${day.labels.jalali} است؟ این برگ تاریخ همین روز است. روز خودت را برگزین تا برگ خودت را ببینی؛ با سال، سن خورشیدی‌ات و فرمانروایان سال تولدت را هم.`} />} />
  },
})
