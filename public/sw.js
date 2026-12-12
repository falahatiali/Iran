/* iiraan.com: reading packs for use without a connection.
 * This worker does nothing until a reader saves a pack on /pocket. It never precaches, never touches server
 * calls, and answers from a saved copy only when the network itself fails; online, every request goes straight
 * through. Saved pages bring the build files (CSS, scripts, fonts) they name, which are content-hashed. */
const PACKS = 'iiraan-packs-v1'
const STATIC = /^\/(assets|fonts|media|icons)\//
const MAX_URLS = 80

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

/** a same-site path and nothing else: «/king/cyrus-ii» yes, «//host» and «https://…» no */
const ok = (u) => typeof u === 'string' && u.startsWith('/') && !u.startsWith('//') && u.length < 200

self.addEventListener('message', (event) => {
  const msg = event.data
  const port = event.ports && event.ports[0]
  if (!msg || !port) return
  const urls = Array.isArray(msg.urls) ? msg.urls.filter(ok).slice(0, MAX_URLS) : []
  if (msg.type === 'save') event.waitUntil(save(urls).then((r) => port.postMessage(r)))
  else if (msg.type === 'remove') event.waitUntil(remove(urls).then(() => port.postMessage({ removed: urls.length })))
})

async function save(urls) {
  const cache = await caches.open(PACKS)
  let saved = 0
  let failed = 0
  for (const url of urls) {
    try {
      const res = await fetch(url, { credentials: 'omit' })
      if (!res.ok) { failed++; continue }
      const type = res.headers.get('content-type') || ''
      const html = type.includes('text/html') ? await res.clone().text() : ''
      await cache.put(url, res)
      saved++
      for (const asset of new Set([...html.matchAll(/(?:href|src)="(\/(?:assets|fonts|media)\/[^"?#]+)"/g)].map((m) => m[1]))) {
        if (await cache.match(asset)) continue
        const a = await fetch(asset, { credentials: 'omit' }).catch(() => null)
        if (a && a.ok) await cache.put(asset, a)
      }
    } catch { failed++ }
  }
  return { saved, failed }
}

async function remove(urls) {
  const cache = await caches.open(PACKS)
  await Promise.all(urls.map((u) => cache.delete(u)))
}

const OFFLINE = '<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
  + '<title>بی‌اینترنت</title><body style="font:18px/2 system-ui;background:#070d1f;color:#f6efe1;padding:2rem;text-align:center">'
  + '<h1>اینترنت نیست</h1><p>این صفحه را برای خواندن بی‌اینترنت نگه نداشته‌اید.</p><p><a style="color:#d9b45a" href="/pocket">بسته‌های نگه‌داشته‌شده</a></p>'

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const page = req.mode === 'navigate'
  if (url.origin !== self.location.origin || (!page && !STATIC.test(url.pathname))) return
  event.respondWith(
    fetch(req).catch(async () => {
      const hit = await caches.match(url.pathname, { cacheName: PACKS })
      if (hit) return hit
      if (page) return new Response(OFFLINE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } })
      return Response.error()
    }),
  )
})
