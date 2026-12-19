/* A sign-in that brings no email (Telegram) still needs a unique key in users.email, which is NOT NULL UNIQUE.
 * That key is a placeholder under a reserved .iiraan.local domain: it is never a mailbox, is never mailed,
 * is never accepted as input, and never leaves the server. Everything outside storage sees null. */

const PLACEHOLDER_SUFFIX = '.iiraan.local'

export function placeholderEmail(provider: 'telegram', providerUserId: string): string {
  return provider === 'telegram' ? 'tg.' + providerUserId + '@telegram' + PLACEHOLDER_SUFFIX : providerUserId
}

export function isPlaceholderEmail(email: string): boolean {
  return email.toLowerCase().endsWith(PLACEHOLDER_SUFFIX)
}

/** The stored address as the reader and the rest of the site may see it: null when the account has no real email. */
export function realEmail(email: string): string | null {
  return isPlaceholderEmail(email) ? null : email
}
