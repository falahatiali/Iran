/* Shapes and small rules of «مخاطبان»: where a visit came from, on what machine, and the steps taken inside a
 * feature. Shared by the server and the browser. */
import type { VisitRow } from './journeyTypes'

/** How the visit reached us, as far as an address and a clock can say. Never more than a likelihood. */
export type Net = 'iran' | 'iran_vpn' | 'vpn' | 'abroad' | 'unknown'
export const NETS: readonly Net[] = ['iran', 'iran_vpn', 'vpn', 'abroad', 'unknown']
export const NET_LABEL: Record<Net, string> = {
  iran: 'ایران، بدون وی‌پی‌ان',
  iran_vpn: 'احتمالاً ایران، با وی‌پی‌ان',
  vpn: 'احتمالاً وی‌پی‌ان یا پراکسی',
  abroad: 'خارج از ایران',
  unknown: 'نامشخص',
}
export const NET_WHY: Record<Net, string> = {
  iran: 'نشانی اینترنتی از ایران است.',
  iran_vpn: 'نشانی اینترنتی از کشور دیگری است، ولی ساعت دستگاه روی وقت تهران است.',
  vpn: 'ساعت دستگاه با ساعت جایی که نشانی اینترنتی نشان می‌دهد نمی‌خواند.',
  abroad: 'نشانی اینترنتی و ساعت دستگاه هر دو بیرون از ایران‌اند.',
  unknown: 'کشور نشانی اینترنتی به دست ما نرسیده است.',
}

/** minutes east of UTC of a named zone at a moment; null when the name is not a zone */
export function zoneOffset(zone: string, at: number): number | null {
  try {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at)
    const g = (t: string) => Number(parts.find((p) => p.type === t)?.value)
    return Math.round((Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(at / 60_000) * 60_000) / 60_000)
  } catch { return null }
}

/** The guess. `country` and `ipZone` come from the address (the edge network tells us); `zone` is the device's own clock. */
export function guessNet(f: { country?: string | null; ipZone?: string | null; zone?: string | null }, at: number): Net {
  const country = (f.country ?? '').toUpperCase()
  if (!/^[A-Z][A-Z0-9]$/.test(country) || country === 'XX') return 'unknown'
  if (country === 'IR') return 'iran'
  if (country === 'T1') return 'vpn'
  const mine = f.zone ? zoneOffset(f.zone, at) : null
  // +3:30 is Iran's alone: a device on that clock with an address abroad
  if (mine != null && mine === zoneOffset('Asia/Tehran', at)) return 'iran_vpn'
  const theirs = f.ipZone ? zoneOffset(f.ipZone, at) : null
  if (mine != null && theirs != null && mine !== theirs) return 'vpn'
  return 'abroad'
}

export interface VisitFactsWire {
  ip: string | null; country: string | null; region: string | null; city: string | null
  os: string; osVersion: string; browser: string; browserVersion: string
  zone: string | null; lang: string | null; screen: string | null; net: Net
  source: string | null; medium: string | null; campaign: string | null
}

/** what the admin may narrow the audience by; every field is an exact match */
export interface AudienceFilter { country?: string; city?: string; device?: string; os?: string; browser?: string; net?: string; lang?: string; source?: string; campaign?: string; ip?: string; who?: string }
export const FILTER_KEYS = ['country', 'city', 'device', 'os', 'browser', 'net', 'lang', 'source', 'campaign', 'ip', 'who'] as const

export interface Slice { value: string; visits: number; people: number; share: number }
export interface AdminAudience {
  days: number
  filter: AudienceFilter
  totals: { visits: number; people: number; ips: number; cities: number; countries: number }
  /** false until any visit carried a city: the edge network is not sending locations yet */
  hasCities: boolean
  net: Slice[]; countries: Slice[]; cities: Slice[]; devices: Slice[]; os: Slice[]; browsers: Slice[]; langs: Slice[]; sources: Slice[]; campaigns: Slice[]
}
export interface AudienceVisits { items: VisitRow[]; next: number | null }

/* ---------- steps inside a feature ---------- */

/** what the browser sends: `f` the feature, `s` the step, `d` a short detail, `v` the visit, `p` the page */
export interface StepPing { f: string; s: string; d?: string; v?: string; p?: string }
export const FEATURE_RE = /^[a-z][a-z0-9-]{1,39}$/
export const STEP_RE = /^[a-z][a-z0-9_-]{0,39}$/

export interface EventWire {
  id: number; feature: string; step: string; detail: string | null; path: string | null; at: number; visit: string | null
  reader: { id: number; name: string; username: string | null } | null
  facts: VisitFactsWire | null
}
export type FeatureStep = import('./funnels').FunnelStep
export interface FeatureRow {
  feature: string; label: string; events: number; visits: number; people: number; lastAt: number; steps: FeatureStep[]
  /** visits that reached the goal per hundred that took the first step of the road; null for a feature without a road */
  conversion: number | null
}
export interface AdminFeatures { days: number; features: FeatureRow[] }
export interface FeatureEvents { items: EventWire[]; next: number | null }
