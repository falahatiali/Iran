/* «راه خون»: walk from one person of the Shahnameh to another, one tie of kin at a time. The day's pair is the
 * same for everyone; a random pair gets its own address so it can be sent to a friend. */
import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import { personById } from '../../../data/shahnameh/dossier/people'
import { shortestPath, tiesOf, TIE_LABEL, type Step } from '../../../lib/shahnameh/kin'
import {
  encodeResult, RAH_GRAPH, RAH_SIZES, RAH_STEP_LIMIT, rahFileName, rahImagePath, rahPagePath, rahText, rahVerdict, randomPuzzle,
  type Puzzle, type RahSize,
} from '../../../lib/shahnameh/rahKhun'
import { step } from '../../../lib/share/steps'
import { ShareCard } from '../../share/ShareCard'
import { ShahnamehShell } from '../ShahnamehShell'
import './dossier.css'

const fa = (n: number) => n.toLocaleString('fa-IR')

function End({ id, label }: { id: string; label: string }) {
  const p = personById[id]
  return <div className="rah-end"><small>{label}</small><b>{p.name}</b><span>{p.role}</span></div>
}

export function RahKhunPage({ puzzle, daily }: { puzzle: Puzzle; daily: boolean }) {
  const navigate = useNavigate()
  const [path, setPath] = useState<Step[]>([])
  const [shown, setShown] = useState(false)
  const key = `${puzzle.from}.${puzzle.to}`
  useEffect(() => { setPath([]); setShown(false); step('rah-khun', 'start', { from: puzzle.from, to: puzzle.to, par: puzzle.par, daily }) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const at = path.length ? path[path.length - 1].to : puzzle.from
  const won = at === puzzle.to
  const stuck = !won && path.length >= RAH_STEP_LIMIT
  const options = useMemo(() => tiesOf(RAH_GRAPH, at), [at])
  const best = useMemo(() => shortestPath(RAH_GRAPH, puzzle.from, puzzle.to) ?? [], [puzzle.from, puzzle.to])
  const result = { ...puzzle, steps: path.length }

  const move = (s: Step) => {
    const next = [...path, s]
    setPath(next)
    if (s.to === puzzle.to) step('rah-khun', 'win', { from: puzzle.from, to: puzzle.to, steps: next.length, par: puzzle.par, daily })
  }
  const another = () => {
    const p = randomPuzzle()
    step('rah-khun', 'random', { from: p.from, to: p.to, par: p.par })
    void navigate({ to: '/shahnameh/rah-khun', search: { from: p.from, to: p.to } })
  }

  return (
    <ShahnamehShell>
      <article className="par">
        <nav className="par-crumb" aria-label="مسیر"><Link to="/shahnameh">شاهنامه</Link> ‹ <Link to="/shahnameh/character">پرونده‌ها</Link> ‹ راه خون</nav>
        <header className="par-head shn-frame">
          <p className="par-kicker">{daily ? 'معمای امروز' : 'معمای آزاد'}</p>
          <h1 className="par-name">راه خون</h1>
          <p className="par-role">از یک چهرهٔ شاهنامه به چهرهٔ دیگر برس. هر قدم یک پیوند خویشاوندی است: پدر، مادر، فرزند یا همسر.</p>
        </header>

        <div className="rah-ends">
          <End id={puzzle.from} label="از" />
          <span className="rah-drop" aria-hidden="true" />
          <End id={puzzle.to} label="تا" />
        </div>

        <ol className="rah-path" aria-label="راهی که آمده‌ای">
          <li><span className="par-bead is-self">{personById[puzzle.from].name}</span></li>
          {path.map((s, i) => (
            <li key={i}><span className="par-bead">{personById[s.to].name}</span><small>{TIE_LABEL[s.tie]}</small></li>
          ))}
        </ol>

        {!won && !stuck && (
          <section className="rah-box" aria-labelledby="rah-next">
            <h2 id="rah-next">خویشان {personById[at].name}؛ کدام تو را نزدیک‌تر می‌کند؟</h2>
            <div className="rah-opts">
              {options.map((s) => (
                <button key={`${s.tie}-${s.to}`} type="button" className="rah-opt" onClick={() => move(s)}>
                  <small>{TIE_LABEL[s.tie]}</small><b>{personById[s.to].name}</b>
                </button>
              ))}
            </div>
            <p className="par-small">قدم‌ها: {fa(path.length)}</p>
            <div className="par-actions">
              <button type="button" className="par-btn" disabled={path.length === 0} onClick={() => { setPath(path.slice(0, -1)); step('rah-khun', 'undo', { steps: path.length }) }}>یک قدم برگرد</button>
              <button type="button" className="par-btn" disabled={path.length === 0} onClick={() => setPath([])}>از نو</button>
              <button type="button" className="par-btn" onClick={() => { setShown(true); step('rah-khun', 'reveal', { from: puzzle.from, to: puzzle.to, steps: path.length }) }}>راه را نشان بده</button>
            </div>
          </section>
        )}

        {stuck && (
          <section className="rah-box rah-win">
            <h2>راه خیلی دراز شد</h2>
            <p className="par-p">بیش از {fa(RAH_STEP_LIMIT)} قدم رفتی. از نو شروع کن.</p>
            <div className="par-actions"><button type="button" className="par-btn is-gold" onClick={() => setPath([])}>از نو</button></div>
          </section>
        )}

        {won && (
          <section className="rah-box rah-win" aria-labelledby="rah-won">
            <h2 id="rah-won">رسیدی!</h2>
            <p className="rah-score">{fa(path.length)} پیوند</p>
            <p className="par-p">{rahVerdict(path.length, puzzle.par)}</p>
            <ShareCard<RahSize>
              feature="rah-khun" sizes={RAH_SIZES} initial="story"
              image={(size) => rahImagePath(encodeResult(puzzle.from, puzzle.to, path.length), size)} fileName={(size) => rahFileName(puzzle, size)}
              page={rahPagePath(puzzle)} text={rahText(result)} title="راه خون"
              facts={{ from: puzzle.from, to: puzzle.to, steps: path.length, par: puzzle.par }}
              note="در کارت فقط دو نام و شمار قدم‌ها می‌آید، نه خود راه. دوستت همین معما را باز می‌کند."
            />
            <div className="par-actions">
              <button type="button" className="par-btn" onClick={() => setPath([])}>دوباره همین معما</button>
              <button type="button" className="par-btn is-gold" onClick={another}>معمای تازه</button>
              {!daily && <Link className="par-btn" to="/shahnameh/rah-khun">معمای امروز</Link>}
            </div>
          </section>
        )}

        {(shown || won) && (
          <section className="rah-box" aria-labelledby="rah-best">
            <span className="par-layer is-kin">تبارنامه</span>
            <h2 id="rah-best">کوتاه‌ترین راه: {fa(puzzle.par)} پیوند</h2>
            <ol className="rah-path">
              <li><Link className="par-bead is-self" to="/shahnameh/character/$slug" params={{ slug: puzzle.from }}>{personById[puzzle.from].name}</Link></li>
              {best.map((s) => (
                <li key={s.to}><Link className="par-bead" to="/shahnameh/character/$slug" params={{ slug: s.to }}>{personById[s.to].name}</Link><small>{TIE_LABEL[s.tie]}</small></li>
              ))}
            </ol>
            <p className="par-small">روی هر نام بزن تا پرونده و بیت‌های سندش را ببینی. پیوندها از تبارنامهٔ شناختهٔ شاهنامه است.</p>
          </section>
        )}

        {!won && <div className="par-actions mt-8"><button type="button" className="par-btn" onClick={another}>معمای تازه</button>{!daily && <Link className="par-btn" to="/shahnameh/rah-khun">معمای امروز</Link>}</div>}
      </article>
    </ShahnamehShell>
  )
}
