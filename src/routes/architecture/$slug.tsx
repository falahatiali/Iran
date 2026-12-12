import { createFileRoute, notFound } from '@tanstack/react-router'
import { DoorEntryPage } from '../../components/doors/DoorPages'
import { doorByKey, entryBySlug, entryDescription } from '../../data/doors'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

const door = doorByKey('architecture')!

export const Route = createFileRoute('/architecture/$slug')({
  loader: ({ params }) => {
    const entry = entryBySlug(door, params.slug)
    if (!entry) throw notFound()
    return { entry }
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const e = d.entry
    const path = `${door.path}/${e.slug}`
    return {
      ...seo({ title: `${e.name}: ${door.label}`, description: entryDescription(e), path }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: door.label, path: door.path }, { name: e.name, path }])])],
    }
  },
  component: Page,
})

function Page() {
  return <DoorEntryPage door={door} entry={Route.useLoaderData().entry} />
}
