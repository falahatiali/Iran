import { createFileRoute } from '@tanstack/react-router'
import { DoorIndex } from '../../components/doors/DoorPages'
import { loadDoor } from '../../data/doors/load'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/liberty/')({
  loader: async () => ({ door: await loadDoor('liberty') }),
  head: ({ loaderData: d }) => (d ? seo({ title: d.door.metaTitle, description: d.door.metaDescription, path: d.door.path }) : {}),
  component: Page,
})

function Page() {
  return <DoorIndex door={Route.useLoaderData().door} />
}
