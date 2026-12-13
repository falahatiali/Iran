/* The puzzle boards, one for each kind of puzzle on the road. A board only shows what the server sent and builds an answer string;
 * whether the answer is right is decided on the server. */
import { Fragment, useState, type CSSProperties, type ReactNode } from 'react'
import type { PuzzleView } from '../../lib/ganj/types'
import { fa } from '../../lib/format'
import { Sign, signName, Tool } from './art'

type Send = (answer: string) => void
interface BoardProps<K extends PuzzleView['kind']> { view: Extract<PuzzleView, { kind: K }>; send: Send; busy: boolean; gear: { id: string; digit: number }[] }

const ASK: Record<PuzzleView['kind'], string> = {
  cipher: 'نامه را به فارسیِ خوانا برگردان و همهٔ جمله را بنویس.',
  lock: 'رمز قفل را پیدا کن. هیچ رقمی در رمز دو بار نیامده است.',
  scales: 'هر نشانه یک رقم از ۱ تا ۹ است و هیچ دو نشانه‌ای یک رقم ندارند. رقم هر نشانه را پیدا کن.',
  guards: 'هر نگهبان یا همیشه راست می‌گوید یا همیشه دروغ. برای هر یک بگو راست‌گوست یا دروغ‌گو، و بگو کلید نزد کیست.',
  skins: 'با ریختن آب از مشکی در مشک دیگر، کاری کن که در یکی از مشک‌ها درست همان اندازهٔ خواسته بماند.',
  bridge: 'همه باید از پل بگذرند. کمترین زمانِ ممکن چند دقیقه است؟',
  seal: 'ابزارها را به ترتیب درست روی ریسمان بیاویز. همهٔ سرنخ‌ها باید با هم درست باشند.',
  paths: 'از خانهٔ «آغاز» تا خانهٔ «پایان» برو، طوری که جمع عددهای راهت کمترین باشد. همان جمع را بنویس.',
  ages: 'از روی سرنخ‌ها سن هر کس را پیدا کن.',
  cycles: 'عددی را پیدا کن که با همهٔ سرنخ‌ها بخواند.',
  tiles: 'روی خانه‌ها بزن تا پُر شوند. عددهای کنار هر ردیف و بالای هر ستون می‌گویند کدام خانه‌ها پُرند.',
  zebra: 'از روی سرنخ‌ها بگو هر چیز از آنِ کیست، و همهٔ خانه‌ها را پر کن.',
}
export const ask = (view: PuzzleView) => (view.kind === 'seal' && view.word !== 'ابزار' ? 'مُهرها را به ترتیب درست در ردیف بنشان. همهٔ سرنخ‌ها باید با هم درست باشند.' : ASK[view.kind])

/** how to read the puzzle: the rule that could be misread, with one small worked example */
const HOW: Record<PuzzleView['kind'], string[]> = {
  cipher: ['همهٔ حرف‌ها به یک اندازه در الفبا جلو رفته‌اند. برای خواندن، هر حرف را همان اندازه به عقب برگردان.', 'نمونه: اگر جابه‌جایی ۲ خانه باشد، «پ» در نامه همان «ا» است و «ت» همان «ب». پیش از «ا» دوباره «ی» می‌آید.'],
  lock: ['نمونه: اگر رمز ۱۲۳ باشد و حدس ۱۳۵، رقم ۱ «سر جای خود» است و رقم ۳ «در جای دیگر». رقم ۵ هیچ نشانه‌ای نمی‌گیرد.'],
  scales: ['عددِ انتهای هر ردیف جمع نشانه‌های همان ردیف است و عددِ زیر هر ستون جمع همان ستون.', 'نمونه: اگر ردیفی دو نشانهٔ یکسان داشته باشد و جمعش ۸ باشد، آن نشانه ۴ است.'],
  guards: ['هر چه دروغ‌گو بگوید وارونهٔ راست است. نمونه: اگر دروغ‌گویی بگوید «کلید نزد من است»، کلید نزد او نیست.', 'کلید فقط نزد یک نفر است.'],
  skins: ['نخست روی مشکی بزن که از آن می‌ریزی، سپس روی مشکی که در آن می‌ریزی. ریختن وقتی می‌ایستد که مشک اول خالی یا مشک دوم پُر شود.', 'نمونه: از مشک ۸ پیمانه‌ایِ پُر در مشک ۳ پیمانه‌ایِ خالی بریزی، ۵ پیمانه در اولی می‌ماند و ۳ پیمانه در دومی.'],
  bridge: ['پل هر بار دست‌بالا دو نفر را تاب می‌آورد و بی فانوس نمی‌شود گذشت، پس هر بار کسی باید فانوس را برگرداند. دو نفر که با هم می‌روند با گام نفر کندتر می‌روند.', 'نمونه: مسافر ۲ دقیقه‌ای و مسافر ۷ دقیقه‌ای با هم ۷ دقیقه در راه‌اند. اگر ۲ دقیقه‌ای فانوس را برگرداند، ۲ دقیقهٔ دیگر هم می‌گذرد.'],
  seal: ['جای ۱ راست‌ترین جاست و شماره‌ها به سمت چپ بالا می‌روند. «جایگاه یکم» همان جای ۱ است. «پیش از» یعنی سمت راست‌تر، با شمارهٔ کمتر.', 'نمونه: «فانوس جایی پیش از کلید است» یعنی اگر کلید در جای ۳ باشد، فانوس در جای ۱ یا ۲ است. «کنار هم» یعنی دو جای پشت سر هم.'],
  paths: ['در هر گام فقط می‌توانی یک خانه به پایین یا یک خانه به چپ بروی. عدد همهٔ خانه‌هایی که پا بر آن‌ها می‌گذاری جمع می‌شود، با آغاز و پایان.', 'نمونه: راهی که از خانه‌های ۳ و ۱ و ۴ و ۲ می‌گذرد، جمعش ۱۰ است.'],
  ages: ['همهٔ سرنخ‌ها با هم درست‌اند. سن‌ها به سال و عدد درست‌اند.', 'نمونه: اگر «آرش ۴ سال از بیژن بزرگ‌تر است» و «جمع سن آن دو ۲۰ است»، آرش ۱۲ ساله و بیژن ۸ ساله است.'],
  cycles: ['نمونه: ۱۷ را اگر ۵تا ۵تا بشماری، سه دسته می‌شود و ۲ تا می‌ماند.', 'عددی که می‌خواهیم با همهٔ سرنخ‌ها با هم می‌خواند.'],
  tiles: ['هر عدد درازای یک رشته از خانه‌های پُرِ چسبیده به هم است. میان دو رشته دست‌کم یک خانهٔ خالی هست.', 'عددهای ردیف را از چپ به راست و عددهای ستون را از بالا به پایین بخوان. نمونه: اگر کنار ردیفی از چپ اول ۲ و بعد ۱ آمده باشد، در آن ردیف از چپ اول دو خانهٔ پُر کنار هم هست، بعد جای خالی، بعد یک خانهٔ پُر.'],
  zebra: ['هر چیز فقط از آنِ یک نفر است و هر نفر از هر دسته یک چیز دارد.', 'راه کار: جدولی روی کاغذ بکش و هر چه سرنخ‌ها رد می‌کنند خط بزن. آنچه می‌ماند پاسخ است.'],
}
export const how = (view: PuzzleView): string[] => (
  view.kind === 'cipher' && view.mirrored ? [...HOW.cipher, 'در این نامه هر واژه وارونه هم نوشته شده است: حرف آخر واژه اول آمده است. جای واژه‌ها در جمله عوض نشده است.']
    : view.kind === 'seal' && view.word !== 'ابزار' ? HOW.seal.map((x) => x.replace('فانوس', 'مُهر دامنه').replace(/کلید/g, 'مُهر درّه'))
      : HOW[view.kind]
)

/** A puzzle as plain text, for the clipboard. The page hands this the decoy and never the puzzle on screen. */
export function plain(intro: string, view: PuzzleView): string {
  const n = (v: number | string) => fa(v)
  const body = ((): string[] => {
    switch (view.kind) {
      case 'cipher': return [view.text, `الفبا: ${[...view.alphabet].join(' ')}`]
      case 'lock': return [`رمز ${n(view.digits)} رقم دارد، از ${n(view.range[0])} تا ${n(view.range[1])}، بی رقم تکراری. حدس‌ها از چپ به راست:`, ...view.clues.map((c) => `${[...c.guess].map(n).join(' ')} : ${n(c.exact)} سر جای خود، ${n(c.near)} در جای دیگر`)]
      case 'scales': return [...view.grid.map((row, r) => `${row.map(signName).join(' + ')} = ${n(view.rows[r])}`), `جمع ستون‌ها: ${view.cols.map((c) => (c == null ? '؟' : n(c))).join('، ')}`]
      case 'guards': return view.says.map((x) => `${view.guards[x.who]}: ${x.text}`)
      case 'skins': return [`گنجایش مشک‌ها: ${view.caps.map(n).join('، ')}. آب آغاز: ${view.start.map(n).join('، ')}. خواسته: ${n(view.target)} پیمانه با دست‌بالا ${n(view.pours)} بار ریختن.`]
      case 'bridge': return view.people.map((x) => `${x.name}: ${n(x.minutes)} دقیقه`)
      case 'seal': return [...view.clues, `رقم‌ها: ${view.items.map((g) => `${g.name} ${n(g.digit)}`).join('، ')}`]
      case 'paths': return view.grid.map((row) => row.map((v) => (v == null ? '■' : n(v))).join(' '))
      case 'ages': return view.clues
      case 'cycles': return view.clues
      case 'tiles': return [`ردیف‌ها: ${view.rows.map((r) => r.map(n).join(' ')).join(' | ')}`, `ستون‌ها: ${view.cols.map((r) => r.map(n).join(' ')).join(' | ')}`]
      case 'zebra': return [`نفرها: ${view.people.join('، ')}`, ...view.cats.map((c) => `${c.name}: ${c.items.join('، ')}`), ...view.clues]
    }
  })()
  return [intro, ask(view), ...how(view), ...body].join('\n')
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
  const [code, setCode] = useState<string[]>(() => Array<string>(view.digits).fill(''))
  const places = [...Array(view.digits).keys()]
  const type = (i: number, raw: string, form: HTMLElement | null) => {
    const d = raw.replace(/[^\d۰-۹]/g, '').slice(-1)
    setCode(code.map((x, k) => (k === i ? d : x)))
    if (d) form?.querySelector<HTMLInputElement>(`[data-place="${i + 1}"]`)?.focus()
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(code.join('')) }}>
      <p className="gj-fine">رقم‌ها را از چپ به راست بخوان: جای ۱ در سمت چپ است. رقم‌های رمز از {fa(view.range[0])} تا {fa(view.range[1])} هستند.</p>
      <ul className="gj-clues">
        <li className="gj-places" aria-hidden="true"><span className="gj-digits" dir="ltr">{places.map((i) => <i key={i}>جای {fa(i + 1)}</i>)}</span></li>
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
      <p className="gj-label">رمز {fa(view.digits)}رقمی، به همان ترتیب حدس‌ها</p>
      <div className="gj-digits gj-answer" dir="ltr">
        {places.map((i) => (
          <label key={i}>
            <input id={i === 0 ? 'gj-lock' : undefined} data-place={i} className="gj-input" inputMode="numeric" maxLength={2} value={code[i]} onChange={(e) => type(i, e.target.value, e.currentTarget.form)} autoComplete="off" aria-label={`رقم جای ${fa(i + 1)} از چپ`} />
            <i>جای {fa(i + 1)}</i>
          </label>
        ))}
      </div>
      <Go busy={busy} off={code.some((x) => !x)} />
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
            <i>مشک {NAMES[i]}</i><b>{fa(level[i])}</b><small>از {fa(cap)} پیمانه</small>
          </button>
        ))}
      </div>
      <p className="gj-turn" role="status">{from === null ? 'از کدام مشک می‌ریزی؟ روی آن بزن.' : `از مشک ${NAMES[from]} در کدام مشک بریزم؟ روی آن بزن.`} <span>{fa(Math.max(left, 0))} بار دیگر می‌توانی بریزی.</span></p>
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

function Seal({ view, send, busy }: BoardProps<'seal'>) {
  const [order, setOrder] = useState<string[]>([])
  const item = (id: string) => view.items.find((g) => g.id === id)!
  const icon = (id: string) => (view.word === 'ابزار' ? id : 'seal')
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(order.map((id) => item(id).digit).join('')) }}>
      <ol className="gj-sealclues">{view.clues.map((c) => <li key={c}>{c}</li>)}</ol>
      <p className="gj-label">{view.word === 'ابزار' ? 'ریسمان' : 'ردیف مُهرها'}: جای ۱ راست‌ترین جاست. هر چه را برداری در نخستین جای خالی می‌نشیند.</p>
      <ol className="gj-pegsrow">
        {view.items.map((_, i) => {
          const id = order[i]
          return <li key={i}>{id ? <button type="button" onClick={() => setOrder(order.filter((x) => x !== id))} aria-label={`برداشتن ${item(id).name}`}><Tool id={icon(id)} size={38} /><b>{fa(item(id).digit)}</b></button> : <span>جای {fa(i + 1)}</span>}{id && <small>جای {fa(i + 1)}</small>}</li>
        })}
      </ol>
      <div className="gj-pick">
        {view.items.filter((g) => !order.includes(g.id)).map((g) => <button key={g.id} type="button" onClick={() => setOrder([...order, g.id])}><Tool id={icon(g.id)} size={30} />{g.name}<b>{fa(g.digit)}</b></button>)}
      </div>
      <Go busy={busy} off={order.length !== view.items.length}>مُهر را بزن</Go>
    </form>
  )
}

const onlyDigits = (v: string) => v.replace(/[^\d۰-۹]/g, '')

function Paths({ view, send, busy }: BoardProps<'paths'>) {
  const [n, setN] = useState('')
  const size = view.grid.length
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(n) }}>
      <div className="gj-grid" dir="ltr" style={{ '--n': size } as CSSProperties} role="img" aria-label="جدول عددها">
        {view.grid.flatMap((row, y) => row.map((v, x) => <span key={`${y}:${x}`} className={v == null ? 'is-wall' : y === 0 && x === size - 1 ? 'is-start' : y === size - 1 && x === 0 ? 'is-end' : undefined}>{v == null ? '' : fa(v)}{y === 0 && x === size - 1 ? <small>آغاز</small> : y === size - 1 && x === 0 ? <small>پایان</small> : null}</span>))}
      </div>
      <p className="gj-fine">آغاز در گوشهٔ بالا و راست است و پایان در گوشهٔ پایین و چپ.{view.grid.some((row) => row.includes(null)) ? ' خانه‌های سیاه بسته‌اند.' : ''}</p>
      <label className="gj-label" htmlFor="gj-paths">کمترین جمع</label>
      <input id="gj-paths" className="gj-input gj-code" dir="ltr" inputMode="numeric" maxLength={4} value={n} onChange={(e) => setN(onlyDigits(e.target.value))} autoComplete="off" />
      <Go busy={busy} off={!n} />
    </form>
  )
}

function Ages({ view, send, busy }: BoardProps<'ages'>) {
  const [v, setV] = useState<string[]>(view.names.map(() => ''))
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(v.join(' ')) }}>
      <ol className="gj-sealclues">{view.clues.map((c) => <li key={c}>{c}</li>)}</ol>
      <div className="gj-fields">
        {view.names.map((name, i) => (
          <label key={name}><span>{name}</span>
            <input className="gj-input gj-code" dir="ltr" inputMode="numeric" maxLength={2} value={v[i]} onChange={(e) => setV(v.map((x, k) => (k === i ? onlyDigits(e.target.value) : x)))} autoComplete="off" />
          </label>
        ))}
      </div>
      <Go busy={busy} off={v.some((x) => !x)} />
    </form>
  )
}

function Cycles({ view, send, busy }: BoardProps<'cycles'>) {
  const [n, setN] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(n) }}>
      <ol className="gj-sealclues">{view.clues.map((c) => <li key={c}>{c}</li>)}</ol>
      <label className="gj-label" htmlFor="gj-cycles">شمار {view.unit}‌ها، با عدد</label>
      <input id="gj-cycles" className="gj-input gj-code" dir="ltr" inputMode="numeric" maxLength={6} value={n} onChange={(e) => setN(onlyDigits(e.target.value))} autoComplete="off" />
      <Go busy={busy} off={!n} />
    </form>
  )
}

function Tiles({ view, send, busy }: BoardProps<'tiles'>) {
  const n = view.rows.length
  const [g, setG] = useState<number[]>(() => Array<number>(n * n).fill(0))
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(g.join('')) }}>
      <div className="gj-tiles" dir="ltr" style={{ '--n': n } as CSSProperties}>
        <span />
        {view.cols.map((c, x) => <span key={x} className="gj-tc">{c.map((k, i) => <i key={i}>{fa(k)}</i>)}</span>)}
        {view.rows.map((c, y) => (
          <Fragment key={y}>
            <span className="gj-tr">{c.map((k, i) => <i key={i}>{fa(k)}</i>)}</span>
            {view.cols.map((_, x) => {
              const i = y * n + x
              return <button key={x} type="button" className={g[i] ? 'is-on' : undefined} aria-pressed={!!g[i]} aria-label={`ردیف ${fa(y + 1)}، ستون ${fa(x + 1)}`} onClick={() => setG(g.map((v, k) => (k === i ? 1 - v : v)))} />
            })}
          </Fragment>
        ))}
      </div>
      <Go busy={busy} off={!g.includes(1)}>نقش را بفرست</Go>
    </form>
  )
}

function Zebra({ view, send, busy }: BoardProps<'zebra'>) {
  const [v, setV] = useState<number[][]>(() => view.people.map(() => view.cats.map(() => -1)))
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(v.map((row) => row.join('')).join('')) }}>
      <ol className="gj-sealclues">{view.clues.map((c) => <li key={c}>{c}</li>)}</ol>
      <p className="gj-fine">{view.cats.map((cat) => `هر ${cat.name}`).join('، ')} فقط از آنِ یک نفر است.</p>
      <ul className="gj-zebra">
        {view.people.map((name, p) => (
          <li key={name}>
            <b>{name}</b>
            {view.cats.map((cat, k) => (
              <select key={cat.name} className="gj-input" aria-label={`${cat.name} ${name}`} value={v[p][k]} onChange={(e) => setV(v.map((row, i) => (i === p ? row.map((x, j) => (j === k ? Number(e.target.value) : x)) : row)))}>
                <option value={-1}>{cat.name}؟</option>
                {cat.items.map((item, i) => <option key={item} value={i}>{item}</option>)}
              </select>
            ))}
          </li>
        ))}
      </ul>
      <Go busy={busy} off={v.some((row) => row.includes(-1))} />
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
    case 'paths': return <Paths view={view} send={send} busy={busy} gear={gear} />
    case 'ages': return <Ages view={view} send={send} busy={busy} gear={gear} />
    case 'cycles': return <Cycles view={view} send={send} busy={busy} gear={gear} />
    case 'tiles': return <Tiles view={view} send={send} busy={busy} gear={gear} />
    case 'zebra': return <Zebra view={view} send={send} busy={busy} gear={gear} />
  }
}
