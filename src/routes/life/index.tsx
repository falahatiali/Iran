import { createFileRoute } from '@tanstack/react-router'
import { LifeStart } from '../../components/life/LifePage'
import { tehranToday } from '../../data/festivals/upcoming'
import { seo } from '../../lib/seo'

/** «زندگی من کنار تاریخ»: the form (docs/life.md). */
export const Route = createFileRoute('/life/')({
  loader: () => ({ year: tehranToday(new Date()).y }),
  head: () => seo({
    title: 'زندگی من کنار تاریخ ایران: از سال تولدت تا امروز',
    description: 'سال تولدت را بنویس و ببین از آن سال تا امروز، سال به سال و با سن خودت، در تاریخ ایران چه ثبت شده است. هر رویداد با منبع.',
    path: '/life',
  }),
  component: function LifeIndex() {
    return <LifeStart thisJalaliYear={Route.useLoaderData().year} />
  },
})
