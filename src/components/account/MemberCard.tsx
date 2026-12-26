/* «کارت عضویت»: the reader's member number in the order of joining, the rank, and the founder's seal for the first
 * thousand (lib/join.ts). Shown on the panel and on the public profile; the share button sends the profile's link. */
import { useState } from 'react'
import { FOUNDERS, isFounder } from '../../lib/join'
import { logStep } from '../../lib/featureSteps'
import { Shamseh } from '../Ornament'
import { num } from '../comments/strings'
import './memberCard.css'

const n = (x: number) => num(x, 'fa')
const fmtDate = (ms: number) => new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' }).format(ms)

export function MemberCard({ name, memberNo, rank, joinedAt, username, own }: { name: string; memberNo: number; rank?: string | null; joinedAt?: number; username?: string | null; own?: boolean }) {
  const founder = isFounder(memberNo)
  const [copied, setCopied] = useState(false)
  async function share() {
    if (!username) return
    const url = `${location.origin}/u/${username}`
    const text = founder ? `من عضو شمارهٔ ${n(memberNo)} «تاریخ ایران» هستم؛ از هزار عضو بنیان‌گذار.` : `من عضو شمارهٔ ${n(memberNo)} «تاریخ ایران» هستم.`
    logStep('member-card', 'share')
    try {
      if (navigator.share) { await navigator.share({ title: 'کارت عضویت تاریخ ایران', text, url }); return }
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setCopied(true); window.setTimeout(() => setCopied(false), 2500)
    } catch { /* the reader closed the share sheet */ }
  }
  return (
    <section className="mb-card ih-p-span" data-founder={founder ? '' : undefined} aria-label="کارت عضویت" data-testid="member-card">
      <Shamseh className="mb-sun" />
      <div className="mb-main">
        <p className="mb-kicker">تاریخ ایران · کارت عضویت</p>
        <p className="mb-name" dir="auto">{name}</p>
        <p className="mb-line">
          {rank && <span>{rank}</span>}
          {joinedAt ? <span>عضو از {fmtDate(joinedAt)}</span> : null}
        </p>
        {founder && <p className="mb-founder" data-testid="founder-seal"><b>بنیان‌گذار</b><span>از {n(FOUNDERS)} عضو نخست</span></p>}
      </div>
      <div className="mb-no">
        <span>عضو شمارهٔ</span>
        <b data-testid="member-no">{n(memberNo)}</b>
        {own && username && <button type="button" className="mb-share" onClick={share}>{copied ? 'رونوشت شد ✓' : 'هم‌رسانی کارت'}</button>}
      </div>
    </section>
  )
}
