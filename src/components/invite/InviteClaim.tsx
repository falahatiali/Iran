/* After a friend who opened an invitation signs in, tell the server once whose link it was (lib/invite.ts). The
 * server decides whether it counts; either way this browser forgets the invitation. Draws nothing. */
import { useEffect } from 'react'
import { INVITE_KEY, parseInvite } from '../../lib/invite'
import { logStep } from '../../lib/featureSteps'
import { claimInvite } from '../../server/membershipApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'

export function InviteClaim() {
  const { me, loaded } = useSession()
  const signedIn = loaded && !!me
  useEffect(() => {
    if (!signedIn) return
    const read = () => { try { return parseInvite(localStorage.getItem(INVITE_KEY), Date.now()) } catch { return null } }
    const p = read()
    if (!p) return
    void mutate(claimInvite, { no: p.no }).then((r) => {
      // a network failure keeps the invitation for the next page
      if (!r.ok && r.error === 'network') return
      try { localStorage.removeItem(INVITE_KEY) } catch { /* private mode */ }
      if (r.ok && r.counted) logStep('invite', 'joined')
    })
  }, [signedIn])
  return null
}
