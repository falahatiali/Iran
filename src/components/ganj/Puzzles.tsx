/* The seven puzzle boards of the first khan. A board only shows what the server sent and builds an answer string;
 * whether the answer is right is decided on the server. */
import { useState, type ReactNode } from 'react'
import { GEAR, type PuzzleView } from '../../lib/ganj/types'
import { fa } from '../../lib/format'
import { Sign, signName, Tool } from './art'

type Send = (answer: string) => void
interface BoardProps<K extends PuzzleView['kind']> { view: Extract<PuzzleView, { kind: K }>; send: Send; busy: boolean; gear: { id: string; digit: number }[] }

export const ASK: Record<PuzzleView['kind'], string> = {
  cipher: 'حرف‌های نامه جابه‌جا شده‌اند. نامه را به فارسی برگردان و همهٔ جمله را بنویس.',
  lock: 'رمز صندوقچه را بنویس. رقم‌های رمز تکراری نیستند.',
  scales: 'هر نشانه یک رقم از ۱ تا ۹ است و هیچ دو نشانه‌ای یک رقم ندارند. رقم هر نشانه را بنویس.',
  guards: 'برای هر نگهبان بگو راست می‌گوید یا دروغ، و نشان بده کلید نزد کیست.',
  skins: 'با ریختن از مشکی در مشک دیگر، اندازهٔ خواسته را در یکی از مشک‌ها جدا کن.',
  bridge: 'کمترین زمانی که همه از پل بگذرند چند دقیقه است؟',
  seal: 'ابزارها را از راست به چپ به ترتیب درست بیاویز. رقم‌های آن‌ها رمز مُهر را می‌سازد.',
}

const Go = ({ busy, off, children = 'پاسخ را بفرست' }: { busy: boolean; off?: boolean; children?: ReactNode }) => (
  <button type="submit" className="gj-btn" disabled={busy || off}>{busy ? 'در حال سنجیدن…' : children}</button>
)

function Cipher({ view, send, busy }: BoardProps<'cipher'>) {
  const [text, setText] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(text) }}>
      <p className="gj-letter" lang="fa">{view.text}</p>
      <ol className="gj-alphabet" aria-label="الفبای فارسی به ترتیب">
        {[...view.alphabet].map((ch, i) => <li key={ch}><b>{ch}</b><small>{fa(i + 1)}</small></li>)}
      </ol>
      <label className="gj-label" htmlFor="gj-cipher">نامه چه می‌گوید؟</label>
      <textarea id="gj-cipher" className="gj-input gj-area" rows={2} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} autoComplete="off" />
      <Go busy={busy} off={text.trim().length < 6} />
    </form>
  )
}

function Lock({ view, send, busy }: BoardProps<'lock'>) {
  const [code, setCode] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(code) }}>
      <ul className="gj-clues">
        {view.clues.map((c) => (
          <li key={c.guess}>
            <span className="gj-digits" dir="ltr">{[...c.guess].map((d, i) => <b key={i}>{fa(d)}</b>)}</span>
            <span className="gj-pegs">
              <span className="gj-peg is-exact" aria-hidden="true" />{fa(c.exact)} سر جای خود
              <span className="gj-peg is-near" aria-hidden="true" />{fa(c.near)} در جای دیگر
            </span>
          </li>
        ))}
      </ul>
      <p className="gj-fine">«سر جای خود»: رقم در رمز هست و جایش هم درست است. «در جای دیگر»: رقم در رمز هست ولی جایش درست نیست.</p>
      <label className="gj-label" htmlFor="gj-lock">رمز {fa(view.digits)}رقمی</label>
      <input id="gj-lock" className="gj-input gj-code" dir="ltr" inputMode="numeric" value={code} maxLength={view.digits} onChange={(e) => setCode(e.target.value.replace(/[^\d۰-۹]/g, ''))} autoComplete="off" />
      <Go busy={busy} off={code.length !== view.digits} />
    </form>
  )
}

function Scales({ view, send, busy }: BoardProps<'scales'>) {
  const [vals, setVals] = useState<Record<string, string>>({})
  const ready = view.symbols.every((s) => vals[s])
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(view.symbols.map((s) => vals[s]).join(' ')) }}>
      <table className="gj-tablet">
        <tbody>
          {view.grid.map((row, r) => (
            <tr key={r}>{row.map((s, c) => <td key={c}><Sign id={s} /></td>)}<th scope="row">{fa(view.rows[r])}</th></tr>
          ))}
          <tr>{view.cols.map((v, c) => <th key={c} scope="col">{v == null ? '؟' : fa(v)}</th>)}<td /></tr>
        </tbody>
      </table>
      <div className="gj-signs">
        {view.symbols.map((s) => (
          <label key={s}><Sign id={s} size={30} /><span className="sr-only">{signName(s)}</span>
            <input className="gj-input gj-one" dir="ltr" inputMode="numeric" maxLength={1} value={vals[s] ?? ''} onChange={(e) => setVals({ ...vals, [s]: e.target.value.replace(/[^\d۰-۹]/g, '') })} aria-label={`رقم ${signName(s)}`} autoComplete="off" />
          </label>
        ))}
      </div>
      <Go busy={busy} off={!ready} />
    </form>
  )
}

function Guards({ view, send, busy }: BoardProps<'guards'>) {
  const [liar, setLiar] = useState<(boolean | null)[]>(() => view.guards.map(() => null))
  const [key, setKey] = useState<number | null>(null)
  const ready = liar.every((l) => l !== null) && key !== null
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(`${liar.map((l) => (l ? 1 : 0)).join('')} ${key! + 1}`) }}>
      <ul className="gj-guards">
        {view.guards.map((name, i) => (
          <li key={name} data-liar={liar[i] === null ? undefined : liar[i]}>
            <p className="gj-guard-name">{name}</p>
            {view.says.filter((s) => s.who === i).map((s) => <p key={s.text} className="gj-say">{s.text}</p>)}
            <div className="gj-choose" role="group" aria-label={`${name} راست می‌گوید یا دروغ؟`}>
              <button type="button" aria-pressed={liar[i] === false} onClick={() => setLiar(liar.map((l, j) => (j === i ? false : l)))}>راست‌گو</button>
              <button type="button" aria-pressed={liar[i] === true} onClick={() => setLiar(liar.map((l, j) => (j === i ? true : l)))}>دروغ‌گو</button>
              <button type="button" className="gj-keybtn" aria-pressed={key === i} onClick={() => setKey(i)}><Tool id="key" size={22} /> کلید نزد اوست</button>
            </div>
          </li>
        ))}
      </ul>
      <Go busy={busy} off={!ready} />
    </form>
  )
}

function Skins({ view, send, busy }: BoardProps<'skins'>) {
  const [moves, setMoves] = useState<[number, number][]>([])
  const [from, setFrom] = useState<number | null>(null)
  const level = moves.reduce((s, [f, t]) => { const m = Math.min(s[f], view.caps[t] - s[t]); const n = [...s]; n[f] -= m; n[t] += m; return n }, view.start)
  const reached = level.includes(view.target)
  const left = view.pours - moves.length
  const tap = (i: number) => {
    if (from === null) { if (level[i] > 0) setFrom(i); return }
    if (from !== i && level[i] < view.caps[i] && left > 0) setMoves([...moves, [from, i]])
    setFrom(null)
  }
  const NAMES = ['بزرگ', 'میانی', 'کوچک']
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(moves.map(([f, t]) => `${f}${t}`).join(' ')) }}>
      <p className="gj-goal">باید درست <b>{fa(view.target)}</b> پیمانه در یکی از مشک‌ها بماند، با دست‌بالا <b>{fa(view.pours)}</b> بار ریختن.</p>
      <div className="gj-skins">
        {view.caps.map((cap, i) => (
          <button key={i} type="button" className="gj-skin" aria-pressed={from === i} onClick={() => tap(i)} aria-label={`مشک ${NAMES[i]}: ${fa(level[i])} از ${fa(cap)} پیمانه`}>
            <span className="gj-skin-body" style={{ blockSize: `${4 + cap * 0.7}rem` }}><span className="gj-water" style={{ blockSize: `${(level[i] / cap) * 100}%` }} /></span>
            <b>{fa(level[i])}</b><small>از {fa(cap)}</small>
          </button>
        ))}
      </div>
      <p className="gj-fine">{from === null ? 'نخست مشکی را بزن که از آن می‌ریزی، سپس مشکی را که در آن می‌ریزی.' : `از مشک ${NAMES[from]} در کدام مشک بریزم؟`} {fa(Math.max(left, 0))} بار دیگر می‌توانی بریزی.</p>
      <div className="gj-row">
        <Go busy={busy} off={!reached}>همین را بفرست</Go>
        <button type="button" className="gj-btn is-quiet" disabled={!moves.length} onClick={() => { setMoves(moves.slice(0, -1)); setFrom(null) }}>یک گام به پس</button>
        <button type="button" className="gj-btn is-quiet" disabled={!moves.length} onClick={() => { setMoves([]); setFrom(null) }}>از نو</button>
      </div>
    </form>
  )
}

function Bridge({ view, send, busy }: BoardProps<'bridge'>) {
  const [n, setN] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(n) }}>
      <ul className="gj-people">
        {view.people.map((p) => <li key={p.name}><span>{p.name}</span><b>{fa(p.minutes)} دقیقه</b></li>)}
      </ul>
      <label className="gj-label" htmlFor="gj-bridge">کمترین زمان، به دقیقه</label>
      <input id="gj-bridge" className="gj-input gj-code" dir="ltr" inputMode="numeric" maxLength={4} value={n} onChange={(e) => setN(e.target.value.replace(/[^\d۰-۹]/g, ''))} autoComplete="off" />
      <Go busy={busy} off={!n} />
    </form>
  )
}

function Seal({ view, send, busy, gear }: BoardProps<'seal'>) {
  const [order, setOrder] = useState<string[]>([])
  const digit = (id: string) => gear.find((g) => g.id === id)?.digit ?? 0
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(order.map(digit).join('')) }}>
      <ol className="gj-sealclues">{view.clues.map((c) => <li key={c}>{c}</li>)}</ol>
      <p className="gj-label">ریسمان، از راست به چپ</p>
      <ol className="gj-pegsrow">
        {GEAR.map((_, i) => {
          const id = order[i]
          return <li key={i}>{id ? <button type="button" onClick={() => setOrder(order.filter((x) => x !== id))} aria-label={`برداشتن ${GEAR.find((g) => g.id === id)!.name}`}><Tool id={id} size={38} /><b>{fa(digit(id))}</b></button> : <span>{fa(i + 1)}</span>}</li>
        })}
      </ol>
      <div className="gj-pick">
        {GEAR.filter((g) => !order.includes(g.id)).map((g) => <button key={g.id} type="button" onClick={() => setOrder([...order, g.id])}><Tool id={g.id} size={30} />{g.name}</button>)}
      </div>
      <Go busy={busy} off={order.length !== GEAR.length}>مُهر را بزن</Go>
    </form>
  )
}

export function Board({ view, send, busy, gear }: { view: PuzzleView; send: Send; busy: boolean; gear: { id: string; digit: number }[] }) {
  switch (view.kind) {
    case 'cipher': return <Cipher view={view} send={send} busy={busy} gear={gear} />
    case 'lock': return <Lock view={view} send={send} busy={busy} gear={gear} />
    case 'scales': return <Scales view={view} send={send} busy={busy} gear={gear} />
    case 'guards': return <Guards view={view} send={send} busy={busy} gear={gear} />
    case 'skins': return <Skins view={view} send={send} busy={busy} gear={gear} />
    case 'bridge': return <Bridge view={view} send={send} busy={busy} gear={gear} />
    case 'seal': return <Seal view={view} send={send} busy={busy} gear={gear} />
  }
}
