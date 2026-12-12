import { createFileRoute, notFound } from '@tanstack/react-router'
import { DoorEntryPage } from '../../components/doors/DoorPages'
import { entryDescription } from '../../data/doors/description'
import { loadEntry } from '../../data/doors/load'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/architecture/$slug')({
  loader: async ({ params }) => {
    const found = await loadEntry('architecture', params.slug)
    if (!found) throw notFound()
    return found
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const { door, entry: e } = d
    const path = `${door.path}/${e.slug}`
    return {
      ...seo({ title: `${e.name}: ${door.label}`, description: entryDescription(e), path }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: door.label, path: door.path }, { name: e.name, path }])])],
    }
  },
  component: Page,
})

function Page() {
  const d = Route.useLoaderData()
  return <DoorEntryPage door={d.door} entry={d.entry} />
}
