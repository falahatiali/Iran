/* «نامه می‌رسد»: the shelf of series. A series is a dated source that reaches the reader in instalments, at the
 * gaps between its own dates. The engine is lib/replay/engine.ts; steps go to the step log as `replay`. */
import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { SERIES } from '../../data/replay'
import { offsets } from '../../lib/replay/engine'
import { step } from '../../lib/share/steps'
import './replay.css'

const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])

export function ReplayShelf() {
  useEffect(() => { step('replay', 'open') }, [])
  return (
    <main className="rp-root">
      <header className="rp-hero">
        <p className="rp-kicker">نامه می‌رسد</p>
        <h1>تاریخ را به همان فاصله‌هایی بخوان که برای خودشان رخ داد</h1>
        <p>از هر روزی که بخواهی شروع کن. هر بخش، پس از همان فاصله‌ای می‌رسد که میان تاریخ‌های خودِ متن هست. بخش فردا را امروز نمی‌شود خواند، و راهت را از هر جا که بروی خودت پیش می‌بری.</p>
      </header>
      <ul className="rp-shelf">
        {SERIES.map((s) => (
          <li key={s.id} className="rp-card">
            <h2><Link to="/replay/$series" params={{ series: s.id }}>{s.title}</Link></h2>
            <p>{s.subtitle}</p>
            <p className="rp-fine">{fa(s.instalments.length)} بخش در {fa(offsets(s).at(-1)! + 1)} روز · {s.source.author}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
