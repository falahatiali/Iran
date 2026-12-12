import { createFileRoute } from '@tanstack/react-router'
import { DoorIndex } from '../../components/doors/DoorPages'
import { doorByKey } from '../../data/doors'
import { seo } from '../../lib/seo'

const door = doorByKey('inventions')!

export const Route = createFileRoute('/inventions/')({
  head: () => seo({ title: door.metaTitle, description: door.metaDescription, path: door.path }),
  component: Page,
})

function Page() {
  return <DoorIndex door={door} />
}
