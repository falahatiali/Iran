import test from 'node:test'
import assert from 'node:assert/strict'
import {
  decodeGitHubFlow,
  encodeGitHubFlow,
  exchangeGitHubCode,
  fetchGitHubProfile,
  githubAuthorizeUrl,
  newGitHubFlow,
  readGitHubConfig,
  selectVerifiedEmail,
} from './oauth'

test('readGitHubConfig requires both keys and builds callback URI cleanly', () => {
  assert.equal(readGitHubConfig({}, 'https://iiraan.com'), null)
  assert.equal(readGitHubConfig({ GITHUB_CLIENT_ID: 'id' }, 'https://iiraan.com'), null)
  assert.deepEqual(readGitHubConfig({ GITHUB_CLIENT_ID: ' id ', GITHUB_CLIENT_SECRET: ' sec ' }, 'https://iiraan.com/'), {
    clientId: 'id',
    clientSecret: 'sec',
    redirectUri: 'https://iiraan.com/account/github/callback',
  })
})

test('flow state encodes, decodes, and rejects tampering', () => {
  const cfg = { clientId: 'cid', clientSecret: 'csec', redirectUri: 'https://iiraan.com/account/github/callback' }
  const flow = newGitHubFlow('/me', 'link')
  const round = decodeGitHubFlow(encodeGitHubFlow(flow))
  assert.deepEqual(round, flow)
  assert.equal(decodeGitHubFlow(undefined), null)
  assert.equal(decodeGitHubFlow('not-valid-json'), null)

  const url = new URL(githubAuthorizeUrl(cfg, flow))
  assert.equal(url.origin + url.pathname, 'https://github.com/login/oauth/authorize')
  assert.equal(url.searchParams.get('scope'), 'read:user user:email')
  assert.equal(url.searchParams.get('state'), flow.state)
  assert.equal(url.searchParams.get('redirect_uri'), cfg.redirectUri)
})

test('selectVerifiedEmail prefers primary verified email and rejects unverified', () => {
  assert.deepEqual(
    selectVerifiedEmail([
      { email: 'alt@example.com', primary: false, verified: true },
      { email: 'main@example.com', primary: true, verified: true },
    ]),
    { ok: true, email: 'main@example.com' },
  )
  assert.deepEqual(
    selectVerifiedEmail([
      { email: 'unv@example.com', primary: true, verified: false },
      { email: 'ok@example.com', primary: false, verified: true },
    ]),
    { ok: true, email: 'ok@example.com' },
  )
  assert.deepEqual(
    selectVerifiedEmail([{ email: 'unv@example.com', primary: true, verified: false }]),
    { ok: false, reason: 'unverified-email' },
  )
  assert.deepEqual(selectVerifiedEmail([]), { ok: false, reason: 'no-email' })
})

test('exchangeGitHubCode and fetchGitHubProfile handle token exchange and private emails', async () => {
  const cfg = { clientId: 'cid', clientSecret: 'csec', redirectUri: 'https://iiraan.com/account/github/callback' }
  const mockFetch: typeof fetch = async (input) => {
    const u = String(input)
    if (u.includes('/login/oauth/access_token')) {
      return new Response(JSON.stringify({ access_token: 'gho_secret_token' }), { status: 200 })
    }
    if (u.endsWith('/user')) {
      return new Response(
        JSON.stringify({ id: 777, login: 'falahatiali', name: 'Ali Falahati', email: null, avatar_url: 'https://avatars.githubusercontent.com/u/777' }),
        { status: 200 },
      )
    }
    if (u.endsWith('/user/emails')) {
      return new Response(
        JSON.stringify([{ email: 'ali@example.com', primary: true, verified: true }]),
        { status: 200 },
      )
    }
    return new Response(null, { status: 404 })
  }

  const token = await exchangeGitHubCode(cfg, 'code123', mockFetch)
  assert.equal(token, 'gho_secret_token')

  const prof = await fetchGitHubProfile(token!, mockFetch)
  assert.equal(prof.ok, true)
  if (prof.ok) {
    assert.deepEqual(prof.profile, {
      id: '777',
      username: 'falahatiali',
      name: 'Ali Falahati',
      email: 'ali@example.com',
      avatarUrl: 'https://avatars.githubusercontent.com/u/777',
    })
  }
})
