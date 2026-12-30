import { createFileRoute } from '@tanstack/react-router'
import { EldersPage } from '../components/elders/EldersPage'
import { tehranToday } from '../data/festivals/upcoming'
import { seo } from '../lib/seo'

/** «از خودش بپرس»: a private interview kit for an elder of the family (docs/elders.md). Nothing is stored on the server. */
export const Route = createFileRoute('/ask-elders')({
  loader: () => ({ year: tehranToday(new Date()).y }),
  head: () => seo({
    title: 'از خودش بپرس: برگهٔ پرسش برای گفت‌وگو با یکی از بزرگان خانواده',
    description: 'سال تولد و شهر کودکی یکی از بزرگان خانواده را بنویس تا برگهٔ پرسشی بسازم از خانهٔ کودکی تا روزهای بزرگ. پاسخ‌ها فقط در مرورگرت می‌مانند و کتاب می‌شوند.',
    path: '/ask-elders',
  }),
  component: function EldersRoute() { return <EldersPage thisYear={Route.useLoaderData().year} /> },
})
