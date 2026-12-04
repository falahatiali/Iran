/* Public handles for /u/<username>. Never derived from the email, so a profile never leaks an address. */
import { randomInt } from 'node:crypto'
import { USERNAME_RE } from '../../lib/accountTypes'
import type { User, UserRepository } from '../comments/storage/types'

/** handles that would read as the site itself or collide with routes */
export const RESERVED = new Set([
  'admin', 'administrator', 'root', 'me', 'my', 'account', 'accounts', 'api', 'auth', 'login', 'logout', 'register', 'signup', 'signin',
  'settings', 'support', 'help', 'about', 'editor', 'editors', 'moderator', 'mod', 'staff', 'team', 'official', 'iiraan', 'iran',
  'tarikh', 'history', 'null', 'undefined', 'system', 'u', 'user', 'users', 'profile', 'www', 'mail', 'noreply', 'no_reply',
])

export function validUsername(name: unknown): string | null {
  if (typeof name !== 'string') return null
  const u = name.trim().toLowerCase()
  return USERNAME_RE.test(u) && !RESERVED.has(u) && !u.includes('__') ? u : null
}

/** a Latin display name gives a readable handle; anything else becomes reader1234 */
export function usernameBase(displayName: string | null): string {
  const latin = (displayName ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 18)
  return validUsername(latin) ? latin : 'reader'
}

export async function assignUsername(users: UserRepository, user: Pick<User, 'id' | 'displayName' | 'username'>): Promise<string> {
  if (user.username) return user.username
  const base = usernameBase(user.displayName)
  for (let i = 0; i < 12; i++) {
    const candidate = base === 'reader' || i > 0 ? `${base}${randomInt(i < 6 ? 1000 : 100000, i < 6 ? 10000 : 1000000)}` : base
    if (await users.updateProfile(user.id, { username: candidate })) return candidate
  }
  throw new Error('could not assign a username')
}
