/* The frame of every /account page: a centred card under a gold emblem. */
import type { ReactNode } from 'react'
import { Shamseh } from '../Ornament'
import { seo } from '../../lib/seo'
import './account.css'
import '../comments/comments.css'

export function AuthCard({ title, lede, children, foot }: { title: string; lede?: ReactNode; children: ReactNode; foot?: ReactNode }) {
  return (
    <section className="ih-a-page ih-c-ui" dir="rtl">
      <div className="ih-a-card">
        <div className="ih-a-card-emblem"><Shamseh className="size-12" /></div>
        <h1 className="ih-a-card-title text-gilded">{title}</h1>
        {lede && <p className="ih-a-card-lede">{lede}</p>}
        {children}
        {foot && <div className="ih-a-card-foot">{foot}</div>}
      </div>
    </section>
  )
}

/** Account pages: never indexed, and a link token in the URL never leaks through Referer. */
export function accountHead(title: string, description: string, path: string) {
  const base = seo({ title, description, path, noindex: true })
  return { ...base, meta: [...(base.meta ?? []), { name: 'referrer', content: 'no-referrer' }] }
}

/** `next` may only point inside this site */
export function safeNext(v: unknown): string | undefined {
  return typeof v === 'string' && /^\/(?!\/)[^\s\\]*$/.test(v) && !v.startsWith('/account') ? v.slice(0, 300) : undefined
}

/** reads ?token= once, then drops it from the address bar and history */
export function takeToken(): string {
  if (typeof window === 'undefined') return ''
  const u = new URL(window.location.href)
  const token = u.searchParams.get('token') ?? ''
  if (token) { u.searchParams.delete('token'); window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash) }
  return token
}
