import { createFileRoute, Link } from '@tanstack/react-router'
import { getProfile } from '../../server/socialApi'
import { Profile } from '../../components/account/Profile'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/u/$username')({
  loader: async ({ params }) => {
    const r = await getProfile({ data: { username: params.username } })
    return r.ok ? r.profile : null
  },
  head: ({ loaderData, params }) => seo({
    title: loaderData ? `${loaderData.displayName} (@${loaderData.username})` : 'نمایه پیدا نشد',
    description: loaderData?.bio || 'نمایهٔ یکی از خوانندگان تاریخ ایران.',
    path: `/u/${params.username}`,
    noindex: true,
  }),
  component: ProfilePage,
})

function ProfilePage() {
  const p = Route.useLoaderData()
  if (!p) {
    return (
      <section className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-24">
        <h1 className="text-3xl font-black text-gilded">این نمایه پیدا نشد</h1>
        <p className="mt-4 text-ivory/70">شاید نام کاربری عوض شده باشد.</p>
        <Link to="/" className="mt-8 glass rounded-full px-6 py-3 min-h-11 inline-flex items-center">بازگشت به خانه</Link>
      </section>
    )
  }
  return <Profile p={p} />
}
