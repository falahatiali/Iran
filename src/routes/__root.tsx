import { HeadContent, Link, Outlet, Scripts, createRootRoute, redirect, useRouter, useRouterState } from '@tanstack/react-router'
import { lazy, Suspense, useEffect, useState } from 'react'
import appCss from '../styles/app.css?url'
import { BackToTop, Footer, Header } from '../components/Layout'
import { Shamseh } from '../components/Ornament'
import { AccountSync } from '../components/account/AccountSync'
import { FollowSync } from '../components/following/FollowSync'
import { READING_BOOT_SCRIPT } from '../lib/reading'
import { VERSE_BOOT_SCRIPT } from '../lib/verseReader'
import { GA_ID, gaEnabled, isPageChange, trackPageView } from '../lib/analytics'
import { CLARITY_ID, clarityEnabled } from '../lib/clarity'
import { installEngagement } from '../lib/engagement'
import { ConsentBanner } from '../components/ConsentBanner'
import { ReadingTracker } from '../components/progress/ReadingTracker'
import { LIST_STOPS } from '../lib/home/pathIds'
import { readableKind } from '../lib/progress/reading'
import { JourneyTracker } from '../components/journey/JourneyTracker'
import { PassportTracker } from '../components/passport/PassportTracker'
import { MedalCeremony } from '../components/medals/MedalCeremony'
import { GameSync } from '../components/games/GameSync'
import { CONSENT_BOOT_SCRIPT } from '../lib/consent'
import { isEnglishPath, isLocaleEnabled, toFarsiPath } from '../lib/locales'
import { isMiniAppPath } from '../lib/telegram/links'
import { TelegramBridge } from '../components/tg/TelegramBridge'
import { TELEGRAM_SCRIPT } from '../lib/telegram/webapp'
import { installReducedMotion } from '../lib/reducedMotion'

// before the first render, so no animation starts before the reader's «reduce motion» setting is known
installReducedMotion()

// Comments load after the page is interactive and never block first paint.
const CommentsRoot = lazy(() => import('../components/comments/CommentsRoot'))
// The reading settings button is not needed for the first paint (the boot script already applied the settings).
// The caravan's strip and arrival card: only on pages that can be a stop, and only once the page is idle.
const CaravanCompanion = lazy(() => import('../components/caravan/CaravanCompanion'))
const ReadingTool = lazy(() => import('../components/ReadingTool').then((m) => ({ default: m.ReadingTool })))

export const Route = createRootRoute({
  beforeLoad: ({ location }) => {
    if (!isLocaleEnabled('en') && isEnglishPath(location.pathname)) {
      throw redirect({ href: `${toFarsiPath(location.pathname)}${location.searchStr}`, statusCode: 302 })
    }
  },
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#070d1f' },
      { title: 'تاریخ ایران' },
    ],
    links: [
      { rel: 'preload', href: '/fonts/Vazirmatn-Regular.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: '/fonts/Vazirmatn-Black.woff2', as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'manifest', href: '/manifest.webmanifest' },
      { rel: 'apple-touch-icon', href: '/icons/icon-192.png' },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
  errorComponent: RootError,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const isEn = pathname.startsWith('/en')
  const router = useRouter()
  useEffect(() => router.subscribe('onBeforeNavigate', (e) => {
    // after the first client-side move, pages fade in (`.page-in`); the server-rendered first paint never does
    if (e.fromLocation && e.pathChanged) document.documentElement.dataset.nav = ''
  }), [router])
  useEffect(() => {
    if (!gaEnabled()) return
    return router.subscribe('onResolved', (e) => {
      // the initial load is counted by the config call; only a new path or query is a page view (not a hash move)
      if (!isPageChange(e.fromLocation, e.toLocation)) return
      requestAnimationFrame(() => trackPageView(e.toLocation.href))
    })
  }, [router])
  useEffect(() => (gaEnabled() ? installEngagement() : undefined), [])
  useEffect(() => {
    // One-time reload guard for stale chunk/asset errors after deployment
    const handleChunkError = (event: ErrorEvent | PromiseRejectionEvent) => {
      const error = 'reason' in event ? event.reason : event.error
      const message = error?.message || String(error)
      
      // Detect dynamic import / chunk loading failures
      if (
        message.includes('Failed to fetch dynamically imported module') ||
        message.includes('error loading dynamically imported module') ||
        message.includes('Importing a module script failed') ||
        message.includes('chunk')
      ) {
        const reloadKey = 'chunk-reload-attempted'
        if (!sessionStorage.getItem(reloadKey)) {
          sessionStorage.setItem(reloadKey, Date.now().toString())
          window.location.reload()
        }
      }
    }
    
    window.addEventListener('error', handleChunkError)
    window.addEventListener('unhandledrejection', handleChunkError)
    
    return () => {
      window.removeEventListener('error', handleChunkError)
      window.removeEventListener('unhandledrejection', handleChunkError)
    }
  }, [])
  
  // Telegram's script, when the page was opened as the Mini App: decided once per document (a script re-added on a
  // later navigation would run again and reset Telegram's state), and first in <head>, as Telegram's docs ask.
  const [miniAppDocument] = useState(() => isMiniAppPath(pathname))
  return (
    <html lang={isEn ? 'en' : 'fa'} dir={isEn ? 'ltr' : 'rtl'} suppressHydrationWarning>
      <head>
        {miniAppDocument && <script src={TELEGRAM_SCRIPT} />}
        <script dangerouslySetInnerHTML={{ __html: READING_BOOT_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: VERSE_BOOT_SCRIPT }} />
        {(gaEnabled() || clarityEnabled()) && <script dangerouslySetInnerHTML={{ __html: CONSENT_BOOT_SCRIPT }} />}
        <HeadContent />
        {/* the Latin serif leads only on English pages; Persian pages fetch it lazily if a Latin run appears */}
        {isEn && <link rel="preload" href="/fonts/GentiumBookPlus-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />}
        {/* ga-init.js / clarity-init.js queue config at once and fetch the vendor tag only once the page has loaded and gone idle */}
        {gaEnabled() && <script defer src="/ga-init.js" data-ga-id={GA_ID} />}
        {clarityEnabled() && <script defer src="/clarity-init.js" data-clarity-id={CLARITY_ID} />}
      </head>
      <body>
        {children}
        {(gaEnabled() || clarityEnabled()) && <ConsentBanner locale={isEn ? 'en' : 'fa'} />}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const isEn = useRouterState({ select: (s) => s.location.pathname.startsWith('/en') })
  const miniApp = useRouterState({ select: (s) => isMiniAppPath(s.location.pathname) })
  const admin = useRouterState({ select: (s) => /^\/admin(?:\/|$)/.test(s.location.pathname) })
  // the Telegram Mini App's own screens draw their own frame: no site header, footer, reading tool or comments
  if (miniApp) {
    return (
      <>
        <TelegramBridge />
        <main id="main"><Outlet /></main>
      </>
    )
  }
  // the admin panel is its own house: its own menu and frame, none of the public site's
  if (admin) return <main id="main"><Outlet /></main>
  return (
    <>
      <TelegramBridge />
      <Header />
      <main id="main"><Outlet /><IdleCaravan /><ClientComments /></main>
      <Footer />
      <BackToTop />
      <IdleReadingTool locale={isEn ? 'en' : 'fa'} />
      <ReadingTracker />
      <JourneyTracker />
      <AccountSync />
      <PassportTracker />
      <MedalCeremony />
      <GameSync />
      <FollowSync />
    </>
  )
}

function NotFound() {
  const isEn = useRouterState({ select: (s) => s.location.pathname.startsWith('/en') })
  return (
    <section className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-24">
      <Shamseh className="size-32 opacity-70" spin />
      <h1 className="text-5xl font-black text-gilded mt-6">404</h1>
      <p className="mt-4 text-ivory/75">{isEn ? 'This leaf of the history is missing.' : 'این برگ از تاریخ گم شده است.'}</p>
      <Link to="/" className="mt-8 glass rounded-full px-6 py-3 hover:border-gold min-h-11 inline-flex items-center">{isEn ? 'Back home' : 'بازگشت به خانه'}</Link>
    </section>
  )
}

function RootError() {
  const isEn = useRouterState({ select: (s) => s.location.pathname.startsWith('/en') })
  return (
    <section className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-24">
      <Shamseh className="size-32 opacity-70" />
      <h1 className="text-4xl font-black text-gilded mt-6">{isEn ? 'Something went wrong' : 'خطایی رخ داد'}</h1>
      <p className="read mt-4 text-ivory/75">{isEn ? 'Please try again in a moment. If it continues, come back later.' : 'لطفاً کمی بعد دوباره تلاش کنید. اگر ادامه داشت، بعداً بازگردید.'}</p>
      <a href="/" className="mt-8 glass rounded-full px-6 py-3 hover:border-gold min-h-11 inline-flex items-center">{isEn ? 'Back home' : 'بازگشت به خانه'}</a>
    </section>
  )
}

/** pages with nothing to comment on: the home page is the caravan's welcome, not an article; under the puzzle game a
 * thread would be the place where answers get passed around */
const NO_COMMENTS = new Set(['/', '/ganjnameh', '/ganjnameh/rah', '/class'])
/** a game table is for its players only (docs/arena.md); a greeting card is made, not discussed */
const NO_COMMENTS_UNDER = ['/games/nard/', '/games/dooz/', '/games/moshaereh/', '/greeting', '/seen', '/corners', '/replay', '/ask-elders', '/khat-khan', '/rasti', '/rights-ledger', '/qabaleh', '/family-scroll', '/house', '/weddings', '/between', '/abjad', '/name-poem', '/library/safarnameh', '/whoami', '/duel', '/where', '/life', '/cup', '/year', '/class/', '/minute']

/** true once the browser is idle after hydration: for UI that must never compete with the first paint */
function useIdle(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }
    if (w.requestIdleCallback) w.requestIdleCallback(() => setReady(true), { timeout: 2500 })
    else setTimeout(() => setReady(true), 600)
  }, [])
  return ready
}

function ClientComments() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const ready = useIdle()
  return ready && !NO_COMMENTS.has(pathname) && !NO_COMMENTS_UNDER.some((p) => pathname.startsWith(p)) ? <Suspense fallback={null}><CommentsRoot /></Suspense> : null
}

function IdleCaravan() {
  const pathname = useRouterState({ select: (s) => s.location.pathname.replace(/\/+$/, '') || '/' })
  const ready = useIdle()
  return ready && (readableKind(pathname) || LIST_STOPS.includes(pathname)) ? <Suspense fallback={null}><CaravanCompanion /></Suspense> : null
}

function IdleReadingTool({ locale }: { locale: 'fa' | 'en' }) {
  return useIdle() ? <Suspense fallback={null}><ReadingTool locale={locale} /></Suspense> : null
}
