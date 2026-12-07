/* The Mini App's context: the live Telegram WebApp (or null in a plain browser), the colour scheme, the verified
 * launch and the public config, plus the native pieces screens use (haptics, the main button). Everything that
 * touches Telegram goes through here, so screens stay plain React and work the same outside Telegram. */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { festivals } from '../../data/festivals/repository'
import { MINI_APP_CONTENT_GROUP, setContentGroup } from '../../lib/analytics'
import { track } from '../../lib/engagement'
import { daysToUpload, mergeCloud, CLOUD_PREFIX } from '../../lib/telegram/cloudProgress'
import { parseStartParam, targetHref, type MiniAppTarget } from '../../lib/telegram/startParam'
import type { MiniAppConfig, TelegramLaunch } from '../../lib/telegram/types'
import { supports, webApp, type HapticImpact, type HapticNotice, type TelegramWebApp } from '../../lib/telegram/webapp'
import { progressStore } from '../../lib/progress/store'
import { EMPTY_STATE, type ChistanState } from '../../lib/chistan/game'
import { getMiniAppConfig, verifyTelegramLaunch } from '../../server/telegramApi'

export type Scheme = 'light' | 'dark'

export interface MiniApp {
  /** null until mounted, and in a plain browser */
  wa: TelegramWebApp | null
  /** false during SSR and the first paint */
  mounted: boolean
  scheme: Scheme
  /** the server's verdict on Telegram's signed launch data; null while asking or outside Telegram */
  launch: TelegramLaunch | null
  config: MiniAppConfig | null
  impact(style?: HapticImpact): void
  notify(type: HapticNotice): void
  select(): void
}

const noop = () => undefined
const Ctx = createContext<MiniApp>({ wa: null, mounted: false, scheme: 'dark', launch: null, config: null, impact: noop, notify: noop, select: noop })
export const useMiniApp = () => useContext(Ctx)

/** the start param of this launch: Telegram's own, or ?tgWebAppStartParam= (the same value, also usable in a browser) */
function startParam(wa: TelegramWebApp | null): string | null {
  return wa?.initDataUnsafe?.start_param ?? new URLSearchParams(location.search).get('tgWebAppStartParam')
}

/** Opens a deep-linked target once per launch (a reload or coming back to /tg must not jump again). */
function takeStartTarget(wa: TelegramWebApp | null): MiniAppTarget | null {
  const raw = startParam(wa)
  if (!raw) return null
  const key = `iiraan-tg-start:${raw}`
  try { if (sessionStorage.getItem(key)) return null; sessionStorage.setItem(key, '1') } catch { /* no storage: jump anyway */ }
  const t = parseStartParam(raw, (kind, slug) => kind !== 'festival' || festivals.has(slug))
  return t.kind === 'home' ? null : t
}

/** Mirrors the daily game's results to Telegram CloudStorage (Bot API 6.9+), so a streak follows the account. */
function useCloudChistan(wa: TelegramWebApp | null) {
  useEffect(() => {
    const cs = wa?.CloudStorage
    if (!wa || !cs || !supports(wa, '6.9')) return
    const store = progressStore()
    let cloud: Record<string, string> = {}
    let live = true
    const upload = () => {
      for (const [k, v] of daysToUpload(store.get<ChistanState>('chistan', EMPTY_STATE), cloud)) {
        cs.setItem(k, v, (err) => { if (!err) cloud = { ...cloud, [k]: v } })
      }
    }
    cs.getKeys((err, keys) => {
      if (err || !live || !keys) return
      const mine = keys.filter((k) => k.startsWith(CLOUD_PREFIX))
      const done = (values: Record<string, string>) => {
        if (!live) return
        cloud = values
        const local = store.get<ChistanState>('chistan', EMPTY_STATE)
        const merged = mergeCloud(local, values)
        if (merged !== local) store.set('chistan', merged)
        upload()
      }
      if (mine.length === 0) done({})
      else cs.getItems(mine, (e, values) => { if (!e && values) done(values) })
    })
    const off = store.subscribe((k) => { if (k === 'chistan') upload() })
    return () => { live = false; off() }
  }, [wa])
}

export function MiniAppProvider({ children, onTarget }: { children: ReactNode; onTarget: (href: string) => void }) {
  const [wa, setWa] = useState<TelegramWebApp | null>(null)
  const [mounted, setMounted] = useState(false)
  const [scheme, setScheme] = useState<Scheme>('dark')
  const [launch, setLaunch] = useState<TelegramLaunch | null>(null)
  const [config, setConfig] = useState<MiniAppConfig | null>(null)
  const goTo = useRef(onTarget)

  useEffect(() => {
    const w = webApp()
    setWa(w)
    setMounted(true)
    if (w) {
      w.ready()
      w.expand()
      setScheme(w.colorScheme === 'light' ? 'light' : 'dark')
    }
    setContentGroup(MINI_APP_CONTENT_GROUP)
    const target = takeStartTarget(w)
    track('miniapp_open', { in_telegram: !!w, tg_platform: w?.platform ?? 'web', entry: target?.kind ?? 'home' })
    if (target) goTo.current(targetHref(target))
    getMiniAppConfig().then(setConfig).catch(() => setConfig({ link: null }))
    if (w) verifyTelegramLaunch({ data: { initData: w.initData } }).then(setLaunch).catch(() => setLaunch({ ok: false, reason: 'malformed' }))
    if (!w) return
    const onTheme = () => setScheme(w.colorScheme === 'light' ? 'light' : 'dark')
    w.onEvent('themeChanged', onTheme)
    return () => w.offEvent('themeChanged', onTheme)
  }, [])

  // the scheme on <html>, so the Mini App's palette (tg.css) and Telegram's --tg-theme-* variables line up
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('tg-app')
    root.dataset.tgScheme = scheme
    return () => { root.classList.remove('tg-app'); delete root.dataset.tgScheme }
  }, [scheme])

  useCloudChistan(wa)

  const value = useMemo<MiniApp>(() => {
    const h = wa && supports(wa, '6.1') ? wa.HapticFeedback : null
    return {
      wa, mounted, scheme, launch, config,
      impact: (s = 'light') => { try { h?.impactOccurred(s) } catch { /* unsupported */ } },
      notify: (t) => { try { h?.notificationOccurred(t) } catch { /* unsupported */ } },
      select: () => { try { h?.selectionChanged() } catch { /* unsupported */ } },
    }
  }, [wa, mounted, scheme, launch, config])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

/** The screen's primary action: Telegram's native main button inside Telegram, a sticky button of our own outside. */
export function MainAction({ text, onClick, shine = false }: { text: string | null; onClick: () => void; shine?: boolean }) {
  const { wa, mounted } = useMiniApp()
  const latest = useRef(onClick)
  useEffect(() => { latest.current = onClick })
  useEffect(() => {
    if (!wa) return
    const mb = wa.MainButton
    if (!text) { mb.hide(); return }
    const click = () => latest.current()
    mb.setParams({ text, is_visible: true, is_active: true, has_shine_effect: shine && supports(wa, '7.10') })
    mb.onClick(click)
    return () => { mb.offClick(click); mb.hide() }
  }, [wa, text, shine])
  if (!mounted || wa || !text) return null
  return (
    <div className="tg-main-action">
      <button type="button" onClick={() => latest.current()}>{text}</button>
    </div>
  )
}
