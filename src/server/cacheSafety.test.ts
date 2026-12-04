/* Cloudflare caches GET responses by URL and may ignore our Cache-Control (the "public-pages" rule sets its own
 * edge TTL). A GET server function that depends on who is asking would then be served from the edge to everyone:
 * one reader's name, or a logged-out answer for a signed-in reader. So a server function that reads or sets the
 * session, the CSRF token or the client's identity must be a POST, which no shared cache stores. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const dir = path.dirname(new URL(import.meta.url).pathname)
const files = fs.readdirSync(dir).filter((f) => /Api\.ts$/.test(f))
const PER_READER = /\b(current|signedIn|ensureCsrf|facts|sessionToken|setSession|clearSession|getCookie|setCookie|getRequestHeader)\(/

test('there are API files to check', () => assert.ok(files.length >= 8))

for (const file of files) {
  const src = fs.readFileSync(path.join(dir, file), 'utf8')
  const parts = src.split(/(?=^export const \w+ = createServerFn\()/m).slice(1)
  for (const part of parts) {
    const name = /^export const (\w+)/.exec(part)![1]
    const method = /createServerFn\(\{ method: '(GET|POST)'/.exec(part)?.[1]
    test(`${file}: ${name} (${method}) is safe for a shared cache`, () => {
      assert.ok(method, 'a server function states its method')
      if (method === 'GET') assert.doesNotMatch(part, PER_READER, `${name} depends on the reader, so it must be a POST`)
    })
  }
}
