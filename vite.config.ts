import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { nitro } from 'nitro/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { isEnglishPath, isLocaleEnabled } from './src/lib/locales.ts'
import { isMiniAppPath } from './src/lib/telegram/links.ts'


/** native (N-API) packages: loaded by Node as they are, never bundled or pre-optimized (resvg draws the share cards) */
const NATIVE = ['@resvg/resvg-js']

export default defineConfig({
  resolve: { tsconfigPaths: true },
  optimizeDeps: { exclude: NATIVE },
  ssr: { external: NATIVE, optimizeDeps: { exclude: NATIVE } },
  plugins: [
    tailwindcss(),
    tanstackStart({
      router: {
        // Loader and component ship in one lazy chunk per route: route data (read by loaders) never lands in the
        // shared entry bundle, and `head` reads only what the loader returns.
        codeSplittingOptions: { defaultBehavior: [['loader', 'component'], ['pendingComponent', 'errorComponent', 'notFoundComponent']] },
      },
      // the Telegram Mini App (/tg) is never prerendered: it lives on today's date and the reader's Telegram
      // `/about#privacy` is `/about`: crawling hash links only re-renders a page and races its own file write
      // /card/** and /birthday/card/* depend on the name in ?n= (the share cards: server/birthday/cardRender.ts)
      // /greeting/card/** carries the names of a greeting card in its query (server/greeting/cardRender.ts)
      // /seen/map/<code> is one reader's own map of Iran (lib/seen/model.ts)
      // /corners/r/<code> is one reader's four corners (lib/corners/model.ts)
      // /replay/n/** is one instalment someone sent (lib/replay/links.ts)
      // /whoami/r/<code> is one reader's result of the test (lib/whoami/model.ts)
      // /duel/<code> is one duel, read from the readers' database (server/duel)
      // /calendar/*.ics answers by its query (the followed list), so a static copy would hide every other list
      prerender: { enabled: true, crawlLinks: true, failOnError: true, filter: ({ path }) => !path.startsWith('/media/') && !path.startsWith('/weekly') && !path.startsWith('/invite/') && !path.startsWith('/calendar/') && !path.startsWith('/card/') && !path.startsWith('/birthday/card/') && !path.startsWith('/greeting/card/') && !path.startsWith('/seen/map/') && !path.startsWith('/corners/r/') && !path.startsWith('/replay/n/') && !path.startsWith('/whoami/r/') && !path.startsWith('/duel/') && !path.startsWith('/where/') && !path.startsWith('/life/') && !path.startsWith('/cup/') && !path.startsWith('/minute/') && !path.startsWith('/class/') && !path.startsWith('/card/class/') && !path.startsWith('/year/r/') && !isMiniAppPath(path.split('?')[0]) && !path.includes('#') && !path.includes('?') && (isLocaleEnabled('en') || !isEnglishPath(path)) },
      pages: [{ path: '/' }, { path: '/cylinder' }, { path: '/en/cylinder' }, { path: '/battle/carrhae' }, { path: '/en/battle/carrhae' }, { path: '/event/28-mordad' }, { path: '/en/event/28-mordad' }, { path: '/archives' }, { path: '/en/archives' }, { path: '/en/king/untash-napirisha' }, { path: '/en/king/shutruk-nakhunte' }, { path: '/en/king/shilhak-inshushinak' }, { path: '/en/king/deioces' }, { path: '/en/king/cyaxares' }, { path: '/en/king/astyages' }, { path: '/en/king/darius-i' }, { path: '/en/king/xerxes-i' }, { path: '/en/king/artaxerxes-i' }, { path: '/en/king/xerxes-ii' }, { path: '/en/king/sogdianus' }, { path: '/en/king/darius-ii' }, { path: '/en/king/artaxerxes-ii' }, { path: '/en/king/artaxerxes-iii' }, { path: '/en/king/artaxerxes-iv' }, { path: '/en/king/darius-iii' }, { path: '/en/king/artaxerxes-v' }, { path: '/en/king/arsaces-i' }, { path: '/en/king/arsaces-ii' }, { path: '/en/king/phriapatius' }, { path: '/en/king/phraates-i' }, { path: '/en/king/mithridates-i' }, { path: '/en/king/phraates-ii' }, { path: '/en/king/artabanus-i' }, { path: '/en/king/mithridates-ii' }, { path: '/en/king/gotarzes-i' }, { path: '/en/king/phraates-v' }, { path: '/en/king/orodes-iii' }, { path: '/en/king/vonones-i' }, { path: '/en/king/artabanus-ii' }, { path: '/en/king/vardanes-i' }, { path: '/en/king/gotarzes-ii' }, { path: '/en/king/vonones-ii' }, { path: '/en/king/vologases-i' }, { path: '/en/king/pacorus-ii' }, { path: '/en/king/osroes-i' }, { path: '/en/king/vologases-iii' }, { path: '/en/king/vologases-iv' }, { path: '/en/king/osroes-ii' }, { path: '/en/king/vologases-v' }, { path: '/en/king/vologases-vi' }, { path: '/en/king/artabanus-iv' }, { path: '/en/king/orodes-i' }, { path: '/en/king/sinatruces' }, { path: '/en/king/phraates-iii' }, { path: '/en/king/mithridates-iii' }, { path: '/en/king/orodes-ii' }, { path: '/en/king/phraates-iv' }, { path: '/en/king/ardashir-i' }, { path: '/en/king/shapur-i' }, { path: '/en/king/hormizd-i' }, { path: '/en/king/bahram-i' }, { path: '/en/king/bahram-ii' }, { path: '/en/king/bahram-iii' }, { path: '/en/king/narseh' }, { path: '/en/king/hormizd-ii' }, { path: '/en/king/adur-narseh' }, { path: '/en/king/shapur-ii' }, { path: '/en/king/ardashir-ii' }, { path: '/en/king/shapur-iii' }, { path: '/en/king/bahram-iv' }, { path: '/en/king/yazdegerd-i' }, { path: '/en/king/bahram-v' }, { path: '/en/king/yazdegerd-ii' }, { path: '/en/king/hormizd-iii' }, { path: '/en/king/peroz-i' }, { path: '/en/king/balash' }, { path: '/en/king/kavad-i' }, { path: '/en/king/jamasp' }, { path: '/en/king/khosrow-i' }, { path: '/en/king/hormizd-iv' }, { path: '/en/king/bahram-chobin' }, { path: '/en/king/khosrow-ii' }, { path: '/en/king/kavad-ii' }, { path: '/en/king/ardashir-iii' }, { path: '/en/king/shahrbaraz' }, { path: '/en/king/boran' }, { path: '/en/king/azarmidokht' }, { path: '/en/king/yazdegerd-iii' }, { path: '/en/king/yaqub-laith' }, { path: '/en/king/ismail-samani' }, { path: '/en/king/adud-al-dawla' }, { path: '/en/king/mahmud' }, { path: '/en/king/alp-arslan' }, { path: '/en/king/malik-shah-i' }, { path: '/en/king/ala-al-din-muhammad' }, { path: '/en/king/jalal-al-din' }, { path: '/en/king/hulagu' }, { path: '/en/king/ghazan' }, { path: '/en/king/timur' }, { path: '/en/king/uzun-hasan' }, { path: '/en/king/ismail-i' }, { path: '/en/king/abbas-i' }, { path: '/king/nader' }, { path: '/en/king/nader' }, { path: '/king/karim-khan' }, { path: '/en/king/karim-khan' }, { path: '/king/agha-mohammad' }, { path: '/en/king/agha-mohammad' }, { path: '/king/naser-al-din' }, { path: '/en/king/naser-al-din' }, { path: '/king/reza-shah' }, { path: '/en/king/reza-shah' }, { path: '/king/mohammad-reza-shah' }, { path: '/en/king/mohammad-reza-shah' }, { path: '/king/fath-ali' }, { path: '/en/king/fath-ali' }, { path: '/timeline' }, { path: '/kings' }, { path: '/about' }, { path: '/en/about' }, { path: '/place/bisotun' }, { path: '/en/place/bisotun' }].filter((p) => isLocaleEnabled('en') || !isEnglishPath(p.path)),
    }),
    // the reminder sender starts with the server (src/server/retention/scheduler.ts; off unless configured)
    // so do the daily backup of the readers' databases and the error alerts (server/plugins/ops.ts)
    // and the telemetry to the collector (server/plugins/observability.ts; off unless OTEL_ENABLED=on)
    nitro({ plugins: ['./server/plugins/retention.ts', './server/plugins/ops.ts', './server/plugins/observability.ts'] }),
    viteReact(),
  ],
})
