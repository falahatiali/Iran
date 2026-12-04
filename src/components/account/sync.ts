/* Signing out from anywhere on the site: one call, then every open tab hears it. */
import { logout } from '../../server/commentsApi'
import { mutate } from '../comments/call'
import { broadcastAuth, setSession } from '../comments/session'

export async function signOut() {
  const r = await mutate(logout, undefined as never)
  if (!r.ok) return false
  setSession({ me: null })
  broadcastAuth()
  return true
}
