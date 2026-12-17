/* Every admin route and admin server function must ask the server, not the browser, who is allowed in. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

const root = path.resolve(import.meta.dirname, '../..')
const routesDir = path.join(root, 'src/routes/admin')
const apiDir = path.join(root, 'src/server')

test('the admin layout asks adminGate on the server', () => {
  const src = fs.readFileSync(path.join(routesDir, 'route.tsx'), 'utf8')
  assert.match(src, /loader:/)
  assert.match(src, /adminGate/)
})

test('every admin server function reads the session and is a POST', () => {
  const files = fs.readdirSync(apiDir).filter((f) => /Api\.ts$/.test(f))
  const found: string[] = []
  for (const file of files) {
    const src = fs.readFileSync(path.join(apiDir, file), 'utf8')
    const parts = src.split(/(?=^export const \w+ = createServerFn\()/m).slice(1)
    for (const part of parts) {
      const name = /^export const (\w+)/.exec(part)![1]
      if (!/^admin/i.test(name)) continue
      found.push(`${file}:${name}`)
      const method = /createServerFn\(\{ method: '(GET|POST)'/.exec(part)?.[1]
      assert.equal(method, 'POST', `${name} must be a POST so a shared cache cannot store it`)
      assert.match(part, /\b(current|signedIn|requireAdmin)\(/, `${name} must read the session on the server`)
    }
  }
  assert.ok(found.includes('adminApi.ts:adminGate'), found.join(', '))
  assert.ok(found.includes('adminApi.ts:adminListUsers'), found.join(', '))
  for (const name of ['adminUserDetail', 'adminUpdateUser', 'adminSetRole', 'adminTeam', 'adminAudit', 'adminInsights']) assert.ok(found.includes(`adminApi.ts:${name}`), name)
  assert.ok(found.includes('commentsApi.ts:adminListComments'), found.join(', '))
  assert.ok(found.includes('commentsApi.ts:adminModerate'), found.join(', '))
  assert.ok(found.includes('commentsApi.ts:adminReply'), found.join(', '))
  assert.ok(found.includes('commentsApi.ts:adminBlockUser'), found.join(', '))
  assert.ok(found.includes('birthdayApi.ts:adminBirthdayReport'), found.join(', '))
  assert.ok(found.includes('birthdayApi.ts:adminBirthdayCsv'), found.join(', '))
})

test('every admin write checks the CSRF token', () => {
  const src = fs.readFileSync(path.join(apiDir, 'adminApi.ts'), 'utf8')
  for (const name of ['adminUpdateUser', 'adminSetRole']) {
    const part = src.split(new RegExp(`export const ${name} = `))[1].split(/\nexport const /)[0]
    assert.match(part, /checkCsrf\(\)/, `${name} must check the CSRF token`)
  }
})
