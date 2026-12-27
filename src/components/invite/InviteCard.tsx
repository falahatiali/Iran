/* The member's own invitation in the panel: the link, a share button, how many friends came, and the way to the
 * badge «میزبان» (lib/invite.ts). */
import { useEffect, useState } from 'react'
import { INVITE, invitePath, isHost } from '../../lib/invite'
import { logStep } from '../../lib/featureSteps'
import { getMyInvites } from '../../server/membershipApi'
import './invite.css'

const n = (x: number) => x.toLocaleString('fa-IR')

export function InviteCard({ memberNo }: { memberNo: number }) {
  const [friends, setFriends] = useState<number | null>(null)
  const [copied, setCopied] = useState(false)
  useEffect(() => { void getMyInvites().then((r) => { if (r.ok) setFriends(r.friends) }).catch(() => {}) }, [])
  const url = typeof location === 'undefined' ? invitePath(memberNo) : location.origin + invitePath(memberNo)
  async function share() {
    logStep('invite', 'share')
    const text = 'تاریخ ایران را با منبع و به زبان ساده بخوان. این دعوت‌نامهٔ من است:'
    try {
      if (navigator.share) { await navigator.share({ title: 'دعوت به تاریخ ایران', text, url }); return }
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setCopied(true); window.setTimeout(() => setCopied(false), 2500)
    } catch { /* the reader closed the share sheet */ }
  }
  const f = friends ?? 0
  return (
    <section className="ih-p-card ih-p-span iv-card" aria-label="دعوت دوستان" data-testid="invite-card">
      <div className="ih-p-card-head"><h2>دوستانت را بیاور</h2></div>
      <p>این پیوند دعوت توست. هر دوستی که با آن بیاید و حساب بسازد، به نام تو شمرده می‌شود. با {n(INVITE.hostAt)} دوست نشان «میزبان» می‌گیری.</p>
      <div className="iv-link">
        <code data-testid="invite-link">{url}</code>
        <button type="button" className="iv-btn" onClick={share} data-testid="invite-share">{copied ? 'کپی شد' : 'فرستادن دعوت'}</button>
      </div>
      {friends != null && (
        <>
          <div className="iv-bar" aria-hidden="true"><i style={{ inlineSize: `${Math.min(100, (f / INVITE.hostAt) * 100)}%` }} /></div>
          <p data-testid="invite-count">{isHost(f) ? `${n(f)} دوست با دعوت تو آمده‌اند. نشان «میزبان» از آن توست.` : f === 0 ? 'هنوز کسی با دعوت تو نیامده است.' : `${n(f)} دوست با دعوت تو آمده؛ ${n(INVITE.hostAt - f)} دوست دیگر تا نشان «میزبان».`}</p>
        </>
      )}
    </section>
  )
}
