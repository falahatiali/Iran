# Sign in with Google

How it works: `/account/google` sends the browser to Google (authorization-code flow with PKCE, a one-time
`state` and `nonce` kept in a 10-minute HttpOnly cookie). Google returns to `/account/google/callback`, the server
trades the code for an ID token, checks issuer, audience, expiry, nonce and `email_verified`, then signs the reader in
with the normal session cookie. Code: `src/server/google/`.

- One person, one account: the account is found by its verified email (made earlier by password, code or Google).
  A new email becomes a new, already verified account. Nothing from Google is stored except the email and, for a new
  account without a name, Google's display name.
- Scopes: `openid email profile` only. No Google verification review is needed; publish the consent screen.
- Off by default: the button and the routes do nothing until `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
- Redirect URIs to register in Google Cloud Console (OAuth client, type Web application):
  `https://iiraan.com/account/google/callback` and, for local work, `http://localhost:3000/account/google/callback`.
- Blocked readers stay blocked; a rate limit of 30 sign-ins per IP per hour applies.
