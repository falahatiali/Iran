import { createFileRoute, notFound } from '@tanstack/react-router'
import { ProvincePage } from '../../../components/dey1404/ProvincePage'
import { PROVINCE_COUNTS, provinceBySlug, type NameRow } from '../../../data/dey1404'
import { seo } from '../../../lib/seo'
import { deyProvinceDescription } from '../../../lib/pageDescriptions'

export const Route = createFileRoute('/event/dey-1404/$province')({
  loader: async ({ params }) => {
    const province = provinceBySlug(params.province)
    if (!province) throw notFound()
    const rows = (await import('../../../data/dey1404/names.json')).default as NameRow[]
    const p = province
    const own = rows.filter((r) => r[3] === province && r[5] !== 3)
    const meta = {
      title: `جاویدنامان استان ${p} در خیزش دی ۱۴۰۴`,
      description: deyProvinceDescription(p, PROVINCE_COUNTS[p], { first: own.filter((r) => r[5] === 1).length, second: own.filter((r) => r[5] === 2).length }),
    }
    return { province, meta, rows: own }
  },
  // head reads the loader's meta: the loader is code-split, so the memorial data stays out of the entry bundle
  head: ({ loaderData, params }) => (loaderData ? seo({ ...loaderData.meta, path: `/event/dey-1404/${params.province}`, image: '/media/dey1404/og.jpg' }) : {}),
  component: function Page() { const d = Route.useLoaderData(); return <ProvincePage province={d.province} rows={d.rows} /> },
})
