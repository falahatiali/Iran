import { useCallback, useEffect, useState } from 'react'
import type { DynastySummary } from '../../server/api'
import { eraNames, fa, range } from '../../lib/format'
import { POCKET_KEY, packUrls, parsePocket, pocketSupported, removePack, savePack, type PocketState } from '../../lib/pocket/pocket'
import './pocket.css'

/** The browser's install prompt, which Chromium offers once and Safari does not have. */
interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }

type Busy = { slug: string; what: 'save' | 'remove' } | null

function useInstall() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null)
  const [standalone, setStandalone] = useState(false)
  useEffect(() => {
    setStandalone(window.matchMedia('(display-mode: standalone)').matches)
    const on = (e: Event) => { e.preventDefault(); setPrompt(e as InstallPrompt) }
    window.addEventListener('beforeinstallprompt', on)
    return () => window.removeEventListener('beforeinstallprompt', on)
  }, [])
  const install = async () => { if (!prompt) return; await prompt.prompt(); await prompt.userChoice; setPrompt(null) }
  return { canPrompt: !!prompt, standalone, install }
}

export function PocketPage({ dynasties }: { dynasties: DynastySummary[] }) {
  const [state, setState] = useState<PocketState>({ v: 1, packs: {} })
  const [supported, setSupported] = useState(true)
  const [busy, setBusy] = useState<Busy>(null)
  const [note, setNote] = useState('')
  const { canPrompt, standalone, install } = useInstall()

  useEffect(() => {
    setSupported(pocketSupported())
    setState(parsePocket(localStorage.getItem(POCKET_KEY)))
  }, [])

  const persist = useCallback((next: PocketState) => { setState(next); localStorage.setItem(POCKET_KEY, JSON.stringify(next)) }, [])

  const toggle = async (d: DynastySummary) => {
    const kept = state.packs[d.slug]
    const urls = packUrls(d.slug, d.rulers.map((r) => r.id))
    setBusy({ slug: d.slug, what: kept ? 'remove' : 'save' })
    setNote('')
    try {
      if (kept) {
        await removePack(urls.slice(1)) // the hub stays: it is the way back
        persist({ v: 1, packs: Object.fromEntries(Object.entries(state.packs).filter(([slug]) => slug !== d.slug)) })
      } else {
        const { saved, failed } = await savePack(urls)
        if (saved === 0) throw new Error('nothing saved')
        persist({ v: 1, packs: { ...state.packs, [d.slug]: { at: Date.now(), pages: saved } } })
        if (failed > 0) setNote(`${fa(failed)} صفحه ذخیره نشد؛ بقیه آماده است.`)
      }
    } catch {
      setNote('نشد. اینترنت را بررسی کنید و دوباره بزنید.')
    } finally {
      setBusy(null)
    }
  }

  const kept = Object.keys(state.packs).length
  const eras = [...new Set(dynasties.map((d) => d.era))]

  return (
    <div className="pk mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="pk-kicker">ایران در جیب</p>
        <h1 className="pk-h1">تاریخ ایران، روی صفحهٔ گوشی و بی‌اینترنت</h1>
        <p className="pk-lede">برنامه‌ای نیست که از فروشگاه بگیرید. سایت را به صفحهٔ اصلی گوشی اضافه می‌کنید و هر دودمان را که خواستید برای خواندن بی‌اینترنت نگه می‌دارید. همه‌چیز فقط در همین دستگاه می‌ماند و چیزی به ما فرستاده نمی‌شود.</p>
      </header>

      <section aria-labelledby="pk-install" className="pk-card">
        <h2 id="pk-install" className="pk-h2">نصب روی گوشی</h2>
        {standalone ? <p>همین الان از روی صفحهٔ اصلی گوشی باز کرده‌اید.</p> : canPrompt ? (
          <button type="button" className="pk-btn pk-primary" onClick={install}>افزودن به صفحهٔ اصلی</button>
        ) : (
          <p>در Chrome از فهرست مرورگر «نصب برنامه» یا «افزودن به صفحهٔ اصلی» را بزنید. در Safari گوشی آیفون دکمهٔ «هم‌رسانی» و بعد «افزودن به صفحهٔ آغازین» را بزنید.</p>
        )}
      </section>

      <section aria-labelledby="pk-packs" className="pk-card">
        <h2 id="pk-packs" className="pk-h2">خواندن بی‌اینترنت</h2>
        {!supported ? <p>این مرورگر نگه‌داری برای خواندن بی‌اینترنت را پشتیبانی نمی‌کند.</p> : (
          <>
            <p>هر بسته صفحهٔ دودمان و صفحهٔ همهٔ فرمانروایانش را نگه می‌دارد. {kept > 0 ? `الان ${fa(kept)} بسته نگه داشته‌اید.` : 'هنوز بسته‌ای نگه نداشته‌اید.'} پیوندهایی که بسته درون خود ندارد (مثل کتابخانه) بی‌اینترنت باز نمی‌شوند.</p>
            <p role="status" aria-live="polite" className="pk-note">{note}</p>
            {eras.map((era) => (
              <div key={era} className="pk-era">
                <h3 className="pk-h3">{eraNames[era] ?? era}</h3>
                <ul className="pk-list">
                  {dynasties.filter((d) => d.era === era).map((d) => {
                    const pack = state.packs[d.slug]
                    const working = busy?.slug === d.slug
                    return (
                      <li key={d.slug} className="pk-row">
                        <span className="pk-name"><b>{d.name}</b><span>{range(d.start, d.end)}</span></span>
                        <button type="button" className={`pk-btn${pack ? ' pk-kept' : ''}`} disabled={busy !== null} aria-pressed={!!pack}
                          onClick={() => toggle(d)}>
                          {working ? (busy?.what === 'save' ? 'در حال نگه‌داری…' : 'در حال حذف…') : pack ? `نگه داشته شد (${fa(pack.pages)} صفحه) · حذف` : 'نگه‌دار'}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </>
        )}
      </section>

      <section aria-labelledby="pk-soon" className="pk-card">
        <h2 id="pk-soon" className="pk-h2">اعلان روزانه</h2>
        <p>اعلان «برگ امروز» روی گوشی هنوز روشن نیست. تا آن زمان، یادآور ایمیلی و تلگرامی سایت کار می‌کند.</p>
      </section>
    </div>
  )
}
