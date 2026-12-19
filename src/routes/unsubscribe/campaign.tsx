import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { seo } from '../../lib/seo'
import { unsubscribeCampaignPublic } from '../../server/campaignsApi'

export const Route = createFileRoute('/unsubscribe/campaign')({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === 'string' ? search.token : '',
  }),
  head: () => seo({
    title: 'لغو اشتراک ایمیل',
    description: 'لغو اشتراک دریافت ایمیل‌های کمپین و خبرنامهٔ تاریخ ایران.',
    path: '/unsubscribe/campaign',
    noindex: true,
  }),
  component: CampaignUnsubscribePage,
})

function CampaignUnsubscribePage() {
  const { token } = Route.useSearch()
  const [state, setState] = useState<'loading' | 'done' | 'invalid'>(token ? 'loading' : 'invalid')

  useEffect(() => {
    if (!token) {
      setState('invalid')
      return
    }
    let alive = true
    unsubscribeCampaignPublic({ data: { token } })
      .then((res) => {
        if (!alive) return
        setState(res.ok && res.unsubscribed ? 'done' : 'invalid')
      })
      .catch(() => {
        if (alive) setState('invalid')
      })
    return () => { alive = false }
  }, [token])

  return (
    <main dir="rtl" style={{ maxWidth: 560, margin: '4rem auto', padding: '0 1.25rem', textAlign: 'center' }}>
      <div style={{ padding: '2rem 1.5rem', borderRadius: 16, border: '1px solid rgba(255,255,255,.14)', background: 'rgba(255,255,255,.04)' }}>
        <h1 style={{ margin: '0 0 1rem', fontSize: '1.45rem' }}>لغو اشتراک ایمیل‌های تاریخ ایران</h1>
        {state === 'loading' && <p>در حال ثبت درخواست لغو اشتراک…</p>}
        {state === 'done' && (
          <>
            <p style={{ lineHeight: 1.9 }}>
              لغو اشتراک شما با موفقیت انجام شد. از این پس ایمیل‌های کمپین و خبرنامهٔ تاریخ ایران برای نشانی شما فرستاده نخواهد شد.
            </p>
            <p style={{ fontSize: '.9rem', opacity: .8 }}>
              حساب کاربری و ورود شما به سایت بدون هیچ تغییری پابرجاست.
            </p>
          </>
        )}
        {state === 'invalid' && (
          <p style={{ lineHeight: 1.9 }}>
            پیوند لغو اشتراک معتبر نیست یا ناقص است. اگر همچنان ایمیلی دریافت می‌کنید، از پیوند پایین همان نامه دوباره تلاش کنید.
          </p>
        )}
        <div style={{ marginTop: '1.5rem' }}>
          <Link to="/" style={{ textDecoration: 'underline', fontWeight: 700 }}>بازگشت به صفحهٔ نخست تاریخ ایران</Link>
        </div>
      </div>
    </main>
  )
}
