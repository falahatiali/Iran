import { createFileRoute, notFound } from '@tanstack/react-router'
import { InvitePage } from '../../components/invite/InvitePage'
import { invitePath, memberNoOf } from '../../lib/invite'
import { seo } from '../../lib/seo'
import { getInviteInfo } from '../../server/membershipApi'

/** A member's invitation link. One per member, so out of search and never prerendered. */
export const Route = createFileRoute('/invite/$no')({
  loader: async ({ params }) => {
    if (!memberNoOf(params.no)) throw notFound()
    const r = await getInviteInfo({ data: { no: params.no } })
    if (!r.ok) throw notFound()
    return { memberNo: r.memberNo, name: r.name }
  },
  head: ({ loaderData: d }) => (d ? seo({
    title: 'دعوت‌نامهٔ تاریخ ایران',
    description: 'یک دوست تو را به «تاریخ ایران» دعوت کرده است: تاریخ ایران از ایلام تا امروز، با منبع و به زبان ساده. خواندن آزاد است و با حساب رایگان راهت برایت می‌ماند.',
    path: invitePath(d.memberNo), noindex: true,
  }) : {}),
  component: function Invite() { const d = Route.useLoaderData(); return <InvitePage memberNo={d.memberNo} name={d.name} /> },
})
