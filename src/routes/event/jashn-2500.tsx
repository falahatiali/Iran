import { createFileRoute } from '@tanstack/react-router'
import { JashnPage } from '../../components/jashn2500/JashnPage'
import { page } from '../../data/jashn2500'
import { JASHN2500_ALTERNATES, seo } from '../../lib/seo'
import { ogImage } from '../../lib/og/card'

export const Route = createFileRoute('/event/jashn-2500')({
  // the loader (code-split with the component) reads the page data, so the entry bundle never imports it
  loader: () => ({ title: page.title.fa, description: page.description.fa }),
  head: ({ loaderData: m }) => (m ? seo({ ...m, path: '/event/jashn-2500', image: ogImage('event', 'jashn-2500'), alternates: [...JASHN2500_ALTERNATES] }) : {}),
  component: function JashnFa() { return <JashnPage locale="fa" /> },
})
