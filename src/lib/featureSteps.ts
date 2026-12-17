/* Steps inside a feature, for the admin's «قدم‌ها» report: `logStep('yalda-card', 'save-image', { design: 3 })`.
 * Fire and forget: it never throws and never waits. The same rule as the page log: nothing is sent for a visitor who
 * asked not to be followed. The step joins the visit the tab is on, so the admin sees it beside that visit's pages,
 * place and machine. Props are ids, counts and scores only: never a typed name or free text. */
import { logFeatureStep } from '../server/journeyApi'
import { CONSENT_STORE_KEY, optedOut, VISIT_KEY, type Visit } from './journeyClient'

export type StepProps = Record<string, string | number | boolean>

export function logStep(feature: string, step: string, props?: StepProps): void {
  try {
    if (typeof window === 'undefined') return
    if (optedOut(navigator as Navigator & { globalPrivacyControl?: boolean }, localStorage.getItem(CONSENT_STORE_KEY))) return
    let visit: string | undefined
    try { const v = sessionStorage.getItem(VISIT_KEY); visit = v ? (JSON.parse(v) as Visit).id : undefined } catch { /* private mode */ }
    let d: string | undefined
    if (props) d = Object.entries(props).slice(0, 8).map(([k, v]) => `${k}=${typeof v === 'boolean' ? (v ? 1 : 0) : String(v).replace(/\s+/g, '_').slice(0, 40)}`).join(' ').slice(0, 160)
    void logFeatureStep({ data: { f: feature, s: step, d, v: visit, p: location.pathname } }).catch(() => {})
  } catch { /* a report must never break the feature */ }
}
