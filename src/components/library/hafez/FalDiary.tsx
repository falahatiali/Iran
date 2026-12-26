/* «دفتر فال»: the ghazals a member drew, newest first, each a link back to its ghazal. A guest sees the shape of it
 * behind the members' wall while the door is closed (lib/gates.ts), and nothing when the admin has opened it. */
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { FalDraw } from '../../../lib/gates'
import { getFalDiary } from '../../../server/membershipApi'
import { useSession } from '../../comments/session'
import { MemberGate, useMounted, useWalled } from '../../join/MemberGate'
import { divan } from '../../../data/library/hafez/repository'
import { fa } from './num'
import './fal.css'

const when = (ms: number) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeZone: 'Asia/Tehran' }).format(ms)
const SHOWN = 12

export function FalDiary() {
  const { me, loaded } = useSession()
  const walled = useWalled('fal-diary')
  const mounted = useMounted()
  const [draws, setDraws] = useState<FalDraw[] | null>(null)
  const [firsts, setFirsts] = useState<Map<number, readonly [string, string]>>(new Map())
  const [all, setAll] = useState(false)
  useEffect(() => {
    if (!me) { setDraws(null); return }
    let live = true
    void getFalDiary().then((r) => { if (live) setDraws(r.ok ? r.draws : []) }).catch(() => { if (live) setDraws([]) })
    void divan.index().then((i) => { if (live) setFirsts(new Map(i.ghazals.map((g) => [g.n, g.first]))) }).catch(() => undefined)
    return () => { live = false }
  }, [me])
  if (!mounted || !loaded || (!me && !walled)) return null
  return (
    <section className="fd" aria-labelledby="fd-h" data-testid="fal-diary">
      <h2 id="fd-h">دفتر فال</h2>
      <MemberGate id="fal-diary" preview={<Sample />}>
        {draws === null ? <p className="fd-empty" aria-busy="true">دفترت را می‌آوریم…</p>
          : draws.length === 0 ? <p className="fd-empty">هنوز فالی در دفترت نیست. نیت کن و فال بگیر؛ هر فال با تاریخش اینجا می‌ماند.</p>
            : (
              <>
                <ol className="fd-list">
                  {(all ? draws : draws.slice(0, SHOWN)).map((d) => (
                    <li key={d.at}>
                      <Link to="/library/hafez/ghazal/$n" params={{ n: String(d.ghazal) }} className="fd-row">
                        <span className="fd-n">غزل {fa(d.ghazal)}</span>
                        <span className="fd-first">{firsts.get(d.ghazal)?.[0] ?? '…'}</span>
                        <time className="fd-when" dateTime={new Date(d.at).toISOString()}>{when(d.at)}</time>
                      </Link>
                    </li>
                  ))}
                </ol>
                {!all && draws.length > SHOWN && <button type="button" className="hf-btn" onClick={() => setAll(true)}>همهٔ {fa(draws.length)} فال</button>}
              </>
            )}
      </MemberGate>
    </section>
  )
}

function Sample() {
  return (
    <ol className="fd-list">
      {[1, 2, 3, 4, 5].map((i) => <li key={i}><span className="fd-row"><span className="fd-n">غزل …</span><span className="fd-first">مصرع نخست غزلی که برایت آمد</span><span className="fd-when">روز فال</span></span></li>)}
    </ol>
  )
}
