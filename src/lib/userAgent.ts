/* A small, dependency-free reading of a User-Agent header: device class, OS and browser with their versions, and
 * whether it is a bot. For site statistics only, never for access decisions (a User-Agent is whatever the client
 * says). Rules are ordered: the first match wins, so browsers built on Chrome are tested before Chrome. */

export type DeviceType = 'mobile' | 'tablet' | 'desktop' | 'unknown'

export interface ParsedUserAgent {
  device: DeviceType
  os: string | null
  osVersion: string | null
  browser: string | null
  browserVersion: string | null
  bot: boolean
}

const BOT = /bot\b|bot\/|crawl|spider|slurp|headlesschrome|phantomjs|lighthouse|pagespeed|google-inspectiontool|facebookexternalhit|embedly|curl\/|wget\/|python-|httpclient|okhttp|go-http-client|node-fetch|axios\/|undici|postman|insomnia|monitor|uptime|preview/i

const dots = (v: string | undefined) => (v ? v.replace(/_/g, '.') : null)
const major = (v: string | null, parts = 2) => (v ? v.split('.').slice(0, parts).join('.') : null)

const BROWSERS: [name: string, re: RegExp][] = [
  ['Telegram', /Telegram-Android\/([\d.]+)/],
  ['Instagram', /Instagram ([\d.]+)/],
  ['Facebook', /FB(?:AV|_IAB)\/([\d.]+)/],
  ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
  ['Opera', /(?:OPR|OPiOS|Opera)\/([\d.]+)/],
  ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
  ['Yandex', /YaBrowser\/([\d.]+)/],
  ['UC Browser', /UCBrowser\/([\d.]+)/],
  ['Vivaldi', /Vivaldi\/([\d.]+)/],
  ['Brave', /Brave\/([\d.]+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
  ['Chrome', /(?:CriOS|Chrome)\/([\d.]+)/],
  ['Safari', /Version\/([\d.]+).*Safari\//],
]

const WINDOWS: Record<string, string> = { '10.0': '10/11', '6.3': '8.1', '6.2': '8', '6.1': '7', '6.0': 'Vista', '5.1': 'XP' }

function readOs(ua: string): [string | null, string | null] {
  let m: RegExpExecArray | null
  if ((m = /HarmonyOS[ /]?([\d.]+)?/.exec(ua))) return ['HarmonyOS', m[1] ?? null]
  if ((m = /iPad.*?OS (\d+[_\d]*)/.exec(ua))) return ['iPadOS', dots(m[1])]
  if ((m = /(?:iPhone|iPod).*?OS (\d+[_\d]*)/.exec(ua))) return ['iOS', dots(m[1])]
  if ((m = /Android ([\d.]+)/.exec(ua))) return ['Android', m[1]]
  if (/Android/.test(ua)) return ['Android', null]
  if ((m = /Windows NT ([\d.]+)/.exec(ua))) return ['Windows', WINDOWS[m[1]] ?? m[1]]
  if ((m = /CrOS \S+ ([\d.]+)/.exec(ua))) return ['ChromeOS', m[1]]
  if ((m = /Mac OS X (\d+[_.\d]*)/.exec(ua))) return ['macOS', dots(m[1])]
  if (/Linux/.test(ua)) return ['Linux', null]
  return [null, null]
}

/** `touch` is the client's own report of touch points: an iPad in desktop mode says "Macintosh" but has touch. */
export function parseUserAgent(raw: string | null | undefined, touch = false): ParsedUserAgent {
  const ua = (raw ?? '').slice(0, 512)
  if (!ua.trim()) return { device: 'unknown', os: null, osVersion: null, browser: null, browserVersion: null, bot: true }
  let [os, osVersion] = readOs(ua)
  let device: DeviceType
  if (/iPad|Tablet|PlayBook|Silk|Kindle/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) device = 'tablet'
  else if (/Mobi|iPhone|iPod|Android|Windows Phone/.test(ua)) device = 'mobile'
  else if (os === 'macOS' && touch) { device = 'tablet'; os = 'iPadOS'; osVersion = null }
  else if (os) device = 'desktop'
  else device = 'unknown'
  let browser: string | null = null
  let browserVersion: string | null = null
  for (const [name, re] of BROWSERS) {
    const m = re.exec(ua)
    if (m) { browser = name; browserVersion = major(m[1]); break }
  }
  return { device, os, osVersion: major(osVersion, 3), browser, browserVersion, bot: BOT.test(ua) }
}
