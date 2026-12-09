/* A stand-in for telegram-web-app.js, served in place of https://telegram.org/js/telegram-web-app.js so the Mini App
 * can be driven offline: it builds window.Telegram.WebApp the way the real script does (initData, theme, the
 * --tg-theme-* CSS variables, BackButton, MainButton, HapticFeedback, CloudStorage) and records every call in
 * window.__tg for the tests to read. Also used by the screenshot script. */
import type { Page } from '@playwright/test'
import { dataCheckString, signInitData } from '../src/server/telegram/initData'

/** The throwaway token the e2e server verifies with (playwright.config.ts); it belongs to no bot. */
export const E2E_BOT_TOKEN = '123456789:AAE2eTokenThatIsNotARealBot_xyz00'

export const LIGHT = { bg_color: '#ffffff', text_color: '#000000', hint_color: '#999999', link_color: '#2481cc', button_color: '#2481cc', button_text_color: '#ffffff', secondary_bg_color: '#f1f1f1', section_separator_color: '#e7e7e7', bottom_bar_bg_color: '#ffffff' }
export const DARK = { bg_color: '#17212b', text_color: '#f5f5f5', hint_color: '#708499', link_color: '#6ab3f3', button_color: '#5288c1', button_text_color: '#ffffff', secondary_bg_color: '#232e3c', section_separator_color: '#111921', bottom_bar_bg_color: '#17212b' }

/** Signed launch data, as Telegram would hand it over (`authAgeSec` back-dates it to test staleness). */
export function signedInitData({ token = E2E_BOT_TOKEN, firstName = 'آرش', startParam, authAgeSec = 0, userId = 424242 }: { token?: string; firstName?: string; startParam?: string; authAgeSec?: number; userId?: number } = {}) {
  const p = new URLSearchParams()
  p.set('query_id', 'AAE2eQueryId')
  p.set('user', JSON.stringify({ id: userId, first_name: firstName, username: 'arash_e2e', language_code: 'fa' }))
  p.set('auth_date', String(Math.floor(Date.now() / 1000) - authAgeSec))
  if (startParam) p.set('start_param', startParam)
  p.set('hash', signInitData(dataCheckString(p), token))
  return p.toString()
}

export interface MockOptions { initData?: string; scheme?: 'light' | 'dark'; startParam?: string; version?: string; cloud?: Record<string, string>; writeAccess?: boolean }

function script(o: MockOptions): string {
  const theme = o.scheme === 'light' ? LIGHT : DARK
  return `(() => {
  const opts = ${JSON.stringify({ initData: o.initData ?? '', scheme: o.scheme ?? 'dark', theme, startParam: o.startParam, version: o.version ?? '8.0', cloud: o.cloud ?? {}, writeAccess: o.writeAccess ?? true })};
  const log = (window.__tg = window.__tg || { calls: [], main: {}, back: false, cloud: opts.cloud });
  const rec = (name, ...args) => { log.calls.push([name, ...args]); };
  const root = document.documentElement;
  if (opts.initData) for (const [k, v] of Object.entries(opts.theme)) root.style.setProperty('--tg-theme-' + k.replace(/_/g, '-'), v);
  root.style.setProperty('--tg-color-scheme', opts.scheme);
  root.style.setProperty('--tg-viewport-stable-height', window.innerHeight + 'px');
  const handlers = {};
  const on = (e, cb) => { (handlers[e] = handlers[e] || new Set()).add(cb); };
  const off = (e, cb) => { handlers[e] && handlers[e].delete(cb); };
  log.fire = (e) => { for (const cb of [...(handlers[e] || [])]) cb(); };
  const cmp = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
  const MainButton = {
    text: 'Continue', isVisible: false,
    setParams(p) { Object.assign(log.main, p); if ('text' in p) this.text = p.text; if ('is_visible' in p) this.isVisible = p.is_visible; rec('MainButton.setParams', p); return this; },
    onClick(cb) { on('mainButtonClicked', cb); return this; }, offClick(cb) { off('mainButtonClicked', cb); return this; },
    show() { this.isVisible = true; log.main.is_visible = true; return this; }, hide() { this.isVisible = false; log.main.is_visible = false; return this; },
  };
  const BackButton = {
    isVisible: false,
    show() { this.isVisible = true; log.back = true; }, hide() { this.isVisible = false; log.back = false; },
    onClick(cb) { on('backButtonClicked', cb); }, offClick(cb) { off('backButtonClicked', cb); },
  };
  window.Telegram = { WebApp: {
    initData: opts.initData,
    initDataUnsafe: opts.startParam ? { start_param: opts.startParam } : {},
    version: opts.version, platform: opts.initData ? 'android' : 'unknown',
    colorScheme: opts.scheme, themeParams: opts.theme, isExpanded: true,
    safeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 }, contentSafeAreaInset: { top: 0, bottom: 0, left: 0, right: 0 },
    BackButton, MainButton,
    HapticFeedback: {
      impactOccurred: (s) => rec('haptic.impact', s), notificationOccurred: (t) => rec('haptic.notification', t), selectionChanged: () => rec('haptic.selection'),
    },
    CloudStorage: {
      setItem: (k, v, cb) => { log.cloud[k] = v; rec('cloud.set', k); cb && cb(null, true); },
      getItems: (ks, cb) => { const out = {}; for (const k of ks) out[k] = log.cloud[k] || ''; cb(null, out); },
      getKeys: (cb) => cb(null, Object.keys(log.cloud)),
    },
    isVersionAtLeast: (v) => cmp(opts.version, v) >= 0,
    ready: () => rec('ready'), expand: () => rec('expand'),
    setHeaderColor: (c) => rec('setHeaderColor', c), setBackgroundColor: (c) => rec('setBackgroundColor', c), setBottomBarColor: (c) => rec('setBottomBarColor', c),
    openLink: (u) => rec('openLink', u), openTelegramLink: (u) => rec('openTelegramLink', u),
    requestWriteAccess: (cb) => { rec('requestWriteAccess'); setTimeout(() => cb && cb(opts.writeAccess), 0); },
    onEvent: on, offEvent: off,
  } };
})();`
}

/** Serve the mock in place of Telegram's script for this page (call before page.goto). */
export async function mockTelegram(page: Page, o: MockOptions = {}) {
  await page.route('https://telegram.org/js/telegram-web-app.js*', (route) => route.fulfill({ contentType: 'application/javascript', body: script(o) }))
}

export const tgCalls = (page: Page) => page.evaluate(() => (window as unknown as { __tg?: { calls: unknown[][] } }).__tg?.calls ?? [])
export const tgState = (page: Page) => page.evaluate(() => {
  const t = (window as unknown as { __tg?: { main: Record<string, unknown>; back: boolean; cloud: Record<string, string> } }).__tg
  return t ? { main: t.main, back: t.back, cloud: t.cloud } : null
})
export const tgFire = (page: Page, event: string) => page.evaluate((e) => (window as unknown as { __tg: { fire(e: string): void } }).__tg.fire(e), event)
