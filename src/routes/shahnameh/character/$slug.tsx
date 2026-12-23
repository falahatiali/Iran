import { createFileRoute, notFound } from '@tanstack/react-router'
import { CharacterPage } from '../../../components/shahnameh/dossier/CharacterPage'
import { dossierOf, fa, stats } from '../../../lib/shahnameh/dossierView'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/shahnameh/character/$slug')({
  // the loader is code-split with the component, so the dossier data stays out of the entry bundle
  loader: ({ params }) => {
    const d = dossierOf(params.slug)
    if (!d) throw notFound()
    const count = d.stats ? `نام او در ${fa(d.stats.bayts)} بیت از ${fa(stats.storyCount)} داستان موجود در سایت آمده است. ` : ''
    return { id: d.person.id, title: `پروندهٔ ${d.person.name} در شاهنامه`, description: `${d.person.name}: ${d.person.role}. ${count}رشتهٔ تبار، هم‌نشینان و بیت‌های سند.` }
  },
  head: ({ loaderData: m }) => (m ? seo({ title: m.title, description: m.description, path: `/shahnameh/character/${m.id}`, image: '/media/shahnameh/gayumars-court.webp' }) : {}),
  component: function CharacterRoute() {
    const { id } = Route.useLoaderData()
    return <CharacterPage id={id} />
  },
})
