/* The seven puzzle moulds of the first khan (five more are in moulds2.ts). Each takes a seeded generator and a level (1..5) and gives back what the
 * browser may see, a judge for the answer, the worked answer (for the admin's preview only) and the hints. Every
 * mould checks, by trying every candidate, that its puzzle has exactly one answer. Server-only: never import from a
 * route or a component. */
import { GEAR, type PuzzleKind, type PuzzleView } from '../../lib/ganj/types'
import { fa } from '../../lib/format'
import { ages, cycles, paths, tiles, zebra } from './moulds2'
import type { Rng } from './rng'

export interface Made {
  view: PuzzleView; judge: (answer: string) => boolean
  /** one answer the judge takes, as the browser would send it (tests and the admin's preview) */
  answer: string
  solution: string; hints: string[]
}

const LATIN: Record<string, string> = { '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9', '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }
/** one spelling for every way a reader may type the same answer */
export function normalise(raw: string): string {
  return String(raw ?? '').slice(0, 400)
    .replace(/[۰-۹٠-٩]/g, (d) => LATIN[d])
    .replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا')
    .replace(/\s|\u200c|\u200d|\u200e|\u200f|[\u064b-\u0652]|[.,\u060c\u061b:!\u061f?\u00ab\u00bb"'()\-_/]/g, '')
    .toLowerCase()
}
const digitsOnly = (raw: string) => normalise(raw).replace(/\D/g, '')
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)))

/* ---------- ۱. نامهٔ رمزی: a shifted alphabet ---------- */
export const ALPHABET = 'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی'
const STONES = ['سرخ', 'سیاه', 'سپید', 'کبود', 'سبز', 'زرد']
const TREES = ['چنار', 'سرو', 'بید', 'گردو', 'توت', 'نارون']
const LOOKS = ['کهن', 'بلند', 'خمیده', 'تنها', 'جوان']
const STEPS = ['سه', 'پنج', 'هفت', 'نه', 'ده']
const WAYS = ['چشمه', 'آبشار', 'تخته‌سنگ', 'گردنه', 'برج سنگی']
const SIDES = ['خاور', 'باختر', 'شمال', 'جنوب']
function cipher(r: Rng, level: number, flavor = 0): Made {
  // the first letter is the grandfather's; the later ones are way-marks left on the mountain
  const plain = flavor === 0
    ? `فانوس زیر سنگ ${r.pick(STONES)} کنار ${r.pick(TREES)} ${r.pick(LOOKS)} است ${r.pick(STEPS)} گام بشمار`
    : r.pick([
      `از ${r.pick(WAYS)} ${r.pick(STEPS)} گام رو به ${r.pick(SIDES)} برو و زیر سنگ ${r.pick(STONES)} را بکاو`,
      `راه از کنار ${r.pick(TREES)} ${r.pick(LOOKS)} می‌گذرد پس از ${r.pick(WAYS)} رو به ${r.pick(SIDES)} بپیچ`,
      `نشانه بر سنگ ${r.pick(STONES)} کنده شده است از ${r.pick(WAYS)} ${r.pick(STEPS)} گام بالا برو`,
    ])
  // the first level is a short step along the alphabet; from the second on it can be any step
  const shift = level <= 1 ? r.between(1, 4) : r.between(3, 29)
  const turn = (w: string, k: number) => [...w].map((ch) => { const i = ALPHABET.indexOf(ch); return i < 0 ? ch : ALPHABET[(i + k) % 32] }).join('')
  const mirrored = level >= 3
  const text = plain.split(' ').map((w) => { const t = turn(w, shift); return mirrored ? [...t].reverse().join('') : t }).join(' ')
  return {
    view: { kind: 'cipher', text, alphabet: ALPHABET, mirrored },
    judge: (a) => normalise(a) === normalise(plain),
    answer: plain,
    solution: `${plain} (جابه‌جایی ${fa(shift)} خانه${mirrored ? '، هر واژه وارونه' : ''})`,
    hints: [
      'هر حرف به اندازهٔ یکسانی در الفبای سی‌ودوحرفی جلو رفته است. پس از «ی» دوباره «ا» می‌آید.',
      mirrored ? 'هر واژه پس از جابه‌جایی وارونه هم نوشته شده است. واژهٔ سه‌حرفی پایان جمله‌های فارسی را به یاد بیاور.' : 'واژهٔ سه‌حرفی میان نامه یک فعل بسیار آشناست. از آن آغاز کن.',
    ],
  }
}

/* ---------- ۲. صندوقچهٔ قفل‌دار: a code from wrong guesses ---------- */
function codes(len: number, lo: number, hi: number): string[] {
  const out: string[] = []
  const go = (s: string) => { if (s.length === len) { out.push(s); return } for (let d = lo; d <= hi; d++) if (!s.includes(String(d))) go(s + d) }
  go('')
  return out
}
const feedback = (code: string, guess: string) => {
  let exact = 0, near = 0
  for (let i = 0; i < code.length; i++) { if (guess[i] === code[i]) exact++; else if (code.includes(guess[i])) near++ }
  return exact * 10 + near
}
function lock(r: Rng, level: number): Made {
  const len = level >= 4 ? 5 : level <= 1 ? 3 : 4
  // the first level uses only the digits 1 to 6: a sixth of the codes, and every clue says more
  const [lo, hi] = level <= 1 ? [1, 6] : [0, 9]
  const all = codes(len, lo, hi)
  const code = r.pick(all)
  let left = all
  const clues: string[] = []
  while (left.length > 1 && clues.length < 12) {
    let best = '', bestLeft = left
    for (let t = 0; t < 10; t++) {
      const g = r.pick(all)
      const f = feedback(code, g)
      if (g === code || f >= (len - 1) * 10 || clues.includes(g)) continue
      const rest = left.filter((c) => feedback(c, g) === f)
      if (!best || rest.length < bestLeft.length) { best = g; bestLeft = rest }
    }
    if (best) { clues.push(best); left = bestLeft }
  }
  // drop every clue the others already imply: the fewer the clues, the harder the lock
  // (the first two levels keep them all: more to hold on to)
  for (const g of level <= 2 ? [] : [...clues]) {
    const others = clues.filter((x) => x !== g)
    if (all.filter((c) => others.every((o) => feedback(c, o) === feedback(code, o))).length === 1) clues.splice(clues.indexOf(g), 1)
  }
  return {
    view: { kind: 'lock', digits: len, range: [lo, hi], clues: r.shuffle(clues).map((g) => { const f = feedback(code, g); return { guess: g, exact: Math.floor(f / 10), near: f % 10 } }) },
    judge: (a) => digitsOnly(a) === code,
    answer: code,
    solution: code,
    hints: [
      'هیچ رقمی در رمز دو بار نیامده است. از حدسی آغاز کن که کمترین نشانه را دارد: رقم‌های آن را می‌شود کنار گذاشت.',
      'دو حدس را که رقم‌های مشترک دارند کنار هم بگذار و ببین جابه‌جا شدن یک رقم چه چیزی را عوض کرده است.',
    ],
  }
}

/* ---------- ۳. ترازوی زرگر: symbols that stand for digits ---------- */
const SYMBOLS = ['sun', 'moon', 'star', 'sarv', 'jam']
function scales(r: Rng, level: number): Made {
  const count = level >= 2 ? 5 : 4
  const syms = SYMBOLS.slice(0, count)
  const perms: number[][] = []
  const go = (p: number[]) => { if (p.length === count) { perms.push(p); return } for (let d = 1; d <= 9; d++) if (!p.includes(d)) go([...p, d]) }
  go([])
  for (let attempt = 0; ; attempt++) {
    const values = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], count)
    const cells = Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => r.int(count)))
    if (new Set(cells.flat()).size < count) continue
    const shown = attempt > 60 ? 4 : clamp(4 - level, 0, 3)
    const colsShown = new Set(r.sample([0, 1, 2, 3], shown))
    const sums = (v: number[]) => [
      ...cells.map((row) => row.reduce((s, c) => s + v[c], 0)),
      ...[0, 1, 2, 3].filter((c) => colsShown.has(c)).map((c) => cells.reduce((s, row) => s + v[row[c]], 0)),
    ].join(',')
    const want = sums(values)
    if (perms.filter((p) => sums(p) === want).length !== 1) continue
    return {
      view: {
        kind: 'scales', symbols: syms, grid: cells.map((row) => row.map((c) => syms[c])),
        rows: cells.map((row) => row.reduce((s, c) => s + values[c], 0)),
        cols: [0, 1, 2, 3].map((c) => (colsShown.has(c) ? cells.reduce((s, row) => s + values[row[c]], 0) : null)),
      },
      judge: (a) => digitsOnly(a) === values.join(''),
      answer: values.join(' '),
      solution: values.join(' '),
      hints: [
        'هر نشانه یک رقم از ۱ تا ۹ است و هیچ دو نشانه‌ای یک رقم ندارند.',
        'دو ردیف را که بیشترین نشانهٔ مشترک دارند از هم کم کن تا فقط یک یا دو نشانه بماند.',
      ],
    }
  }
}

/* ---------- ۴. نگهبانان دروازه: who lies, and who holds the key ---------- */
const HEROES = ['رستم', 'اردشیر بابکان', 'آرش', 'گردآفرید', 'شاپور', 'بهرام گور', 'سیاوش', 'آریوبرزن', 'سورنا', 'کاوه', 'زال', 'تهمینه', 'بابک', 'یعقوب لیث']
interface World { liar: boolean[]; key: number }
interface Saying { type: number; text: string; holds: (w: World) => boolean }
function guards(r: Rng, level: number): Made {
  // three guards who speak plainly at the first level, then one more a level and harder sentences, up to six
  const n = [3, 4, 5, 6, 6][Math.min(5, Math.max(1, level)) - 1]
  const kinds = level <= 1 ? 4 : level === 2 ? 5 : 8
  const names = r.sample(HEROES, n)
  const worlds: World[] = []
  for (let m = 0; m < 1 << n; m++) for (let k = 0; k < n; k++) worlds.push({ liar: Array.from({ length: n }, (_, i) => !!(m & (1 << i))), key: k })
  const q = (i: number) => `«${names[i]}»`
  const saying = (me: number): Saying => { const type = r.int(kinds); return { type, ...say(me, type) } }
  const say = (me: number, type: number): Omit<Saying, 'type'> => {
    const other = () => { let x = r.int(n); while (x === me) x = r.int(n); return x }
    switch (type) {
      case 0: { const x = other(); return { text: `${q(x)} دروغ می‌گوید.`, holds: (w) => w.liar[x] } }
      case 1: { const x = other(); return { text: `${q(x)} راست می‌گوید.`, holds: (w) => !w.liar[x] } }
      case 2: { const x = other(); return { text: `کلید نزد ${q(x)} است.`, holds: (w) => w.key === x } }
      case 3: { const x = r.int(n); return { text: x === me ? 'کلید نزد من نیست.' : `کلید نزد ${q(x)} نیست.`, holds: (w) => w.key !== x } }
      case 4: { const k = r.between(1, n - 1); return { text: `شمار دروغ‌گویان میان ما درست ${fa(k)} است.`, holds: (w) => w.liar.filter(Boolean).length === k } }
      case 5: { const x = other(); let y = other(); while (y === x) y = other(); return { text: `${q(x)} و ${q(y)} هم‌سرشت‌اند: یا هر دو راست می‌گویند یا هر دو دروغ.`, holds: (w) => w.liar[x] === w.liar[y] } }
      case 6: return { text: 'کلید نزد یکی از دروغ‌گویان است.', holds: (w) => w.liar[w.key] }
      default: { const x = other(); return { text: `من و ${q(x)} هم‌سرشت نیستیم.`, holds: (w) => w.liar[me] !== w.liar[x] } }
    }
  }
  for (;;) {
    const truth: World = { liar: Array.from({ length: n }, () => r.int(5) < 2), key: r.int(n) }
    const liars = truth.liar.filter(Boolean).length
    if (n <= 4 ? liars < 1 || liars > n - 1 : liars < 2 || liars > n - 2) continue
    const says: { who: number; s: Saying }[] = []
    for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
      let s = saying(i)
      const taken = (x: Saying) => says.some((y) => y.who === i && y.s.type === x.type)
      for (let t = 0; t < 40 && (s.holds(truth) === truth.liar[i] || taken(s)); t++) s = saying(i)
      if (s.holds(truth) !== truth.liar[i] && !taken(s)) says.push({ who: i, s })
    }
    const count = (list: typeof says) => worlds.filter((w) => list.every(({ who, s }) => s.holds(w) !== w.liar[who])).length
    if (count(says) !== 1) continue
    // drop what the rest already implies, but leave every guard at least one sentence
    for (const x of r.shuffle(says)) {
      const others = says.filter((y) => y !== x)
      if (others.some((y) => y.who === x.who) && count(others) === 1) says.splice(says.indexOf(x), 1)
    }
    const answer = `${truth.liar.map((l) => (l ? '1' : '0')).join('')}${truth.key + 1}`
    return {
      view: { kind: 'guards', guards: names, says: says.map(({ who, s }) => ({ who, text: s.text })) },
      judge: (a) => digitsOnly(a) === answer,
      answer,
      solution: `دروغ‌گویان: ${names.filter((_, i) => truth.liar[i]).join('، ')}. کلید نزد ${names[truth.key]}.`,
      hints: [
        'هر نگهبان یا همیشه راست می‌گوید یا همیشه دروغ. اگر کسی دربارهٔ دیگری حرف زده، آن دو را با هم بسنج: یک فرض بگذار و ببین به ناسازگاری می‌رسد یا نه.',
        level <= 1 ? 'فرض کن یکی راست می‌گوید و ببین حرف‌های دیگران با آن جور درمی‌آید یا نه. اگر جور نشد، او دروغ‌گوست.' : 'از جمله‌ای آغاز کن که شمار دروغ‌گویان را می‌گوید یا دو نفر را هم‌سرشت می‌خواند. این جمله‌ها بیشترین راه را می‌بندند.',
      ],
    }
  }
}

/* ---------- ۵. سه مشک کاروان‌سرا: measure by pouring ---------- */
function pour(state: number[], caps: number[], from: number, to: number): number[] | null {
  if (from === to || state[from] === 0 || state[to] === caps[to]) return null
  const moved = Math.min(state[from], caps[to] - state[to])
  const next = [...state]; next[from] -= moved; next[to] += moved
  return next
}
function distances(caps: number[], start: number[]): Map<number, number> {
  const best = new Map<number, number>()
  const seen = new Set([start.join(',')])
  let layer = [start]
  for (let d = 0; layer.length; d++) {
    const next: number[][] = []
    for (const s of layer) {
      for (const v of s) if (!best.has(v)) best.set(v, d)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const t = pour(s, caps, i, j); if (t && !seen.has(t.join(','))) { seen.add(t.join(',')); next.push(t) } }
    }
    layer = next
  }
  return best
}
/** a shortest list of pours that leaves `target` in one of the skins */
function shortest(caps: number[], start: number[], target: number): string {
  const seen = new Map<string, string>([[start.join(','), '']])
  let layer = [start]
  while (layer.length) {
    const next: number[][] = []
    for (const s of layer) {
      const path = seen.get(s.join(','))!
      if (s.includes(target)) return path.trim()
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const t = pour(s, caps, i, j); if (t && !seen.has(t.join(','))) { seen.set(t.join(','), `${path} ${i}${j}`); next.push(t) } }
    }
    layer = next
  }
  return ''
}
function skins(r: Rng, level: number): Made {
  let pick = { caps: [8, 5, 3], target: 4, pours: 6 }
  const wanted = 6 + level
  for (let t = 0; t < 60; t++) {
    const c = r.between(3, 9), b = r.between(c + 1, 13)
    const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x)
    if (gcd(b, c) !== 1) continue
    const caps = [b + c, b, c]
    const far = [...distances(caps, [b + c, 0, 0])].filter(([v]) => v > 0)
    const fit = far.filter(([, d]) => d <= wanted).sort((x, y) => y[1] - x[1])[0]
    if (fit && (fit[1] > pick.pours || (fit[1] === pick.pours && r.int(2) === 0))) pick = { caps, target: fit[0], pours: fit[1] }
    if (pick.pours === wanted && t > 20) break
  }
  const { caps, target, pours } = pick
  const start = [caps[0], 0, 0]
  return {
    view: { kind: 'skins', caps, start, target, pours },
    judge: (a) => {
      const moves = digitsOnly(a)
      if (!moves || moves.length % 2 || moves.length / 2 > pours) return false
      let s: number[] | null = start
      for (let i = 0; i < moves.length && s; i += 2) { const f = +moves[i], t = +moves[i + 1]; s = f < 3 && t < 3 ? pour(s, caps, f, t) : null }
      return !!s && s.includes(target)
    },
    answer: shortest(caps, start, target),
    solution: `${fa(target)} پیمانه در ${fa(pours)} بار ریختن`,
    hints: [
      'مشک‌ها نشانه ندارند: هر بار یا مشکی که می‌ریزی خالی می‌شود یا مشکی که در آن می‌ریزی پر.',
      'دو راه بیشتر نیست: نخست در مشک میانی بریزی یا نخست در مشک کوچک. هر دو را تا پایان برو و کوتاه‌تر را بردار.',
    ],
  }
}

/* ---------- ۶. پل شبانه: the least time for everyone to cross ---------- */
function crossing(times: number[]): number {
  const n = times.length, full = (1 << n) - 1
  const dist = new Map<number, number>([[0, 0]])
  // state: who stands on the far bank, plus one bit for the lantern (0 near, 1 far)
  for (let changed = true; changed;) {
    changed = false
    for (const [state, d] of [...dist]) {
      const far = state >> 1, lampFar = state & 1
      const here = [...Array(n).keys()].filter((i) => !!(far & (1 << i)) === !!lampFar)
      for (let i = 0; i < here.length; i++) for (let j = i; j < here.length; j++) {
        const a = here[i], b = here[j]
        const moved = (1 << a) | (1 << b)
        const next = ((lampFar ? far & ~moved : far | moved) << 1) | (lampFar ? 0 : 1)
        const cost = d + Math.max(times[a], times[b])
        if (cost < (dist.get(next) ?? Infinity)) { dist.set(next, cost); changed = true }
      }
    }
  }
  return dist.get((full << 1) | 1)!
}
function bridge(r: Rng, level: number): Made {
  const n = level >= 3 ? 6 : 5
  for (;;) {
    const times = r.sample(Array.from({ length: 24 }, (_, i) => i + 1), n).sort((a, b) => a - b)
    const best = crossing(times)
    const escort = times.slice(1).reduce((s, t) => s + t, 0) + (n - 2) * times[0]
    // keep only crossings where the obvious plan (the fastest walks everyone over) is not the best one
    if (best >= escort) continue
    const people = r.shuffle(r.sample(HEROES, n).map((name, i) => ({ name, minutes: times[i] })))
    return {
      view: { kind: 'bridge', people },
      judge: (a) => digitsOnly(a) === String(best),
      answer: String(best),
      solution: `${fa(best)} دقیقه (راه ساده ${fa(escort)} دقیقه می‌شود)`,
      hints: [
        'اینکه تندترین مسافر هر بار فانوس را برگرداند همیشه بهترین راه نیست.',
        'دو کندترین مسافر را با هم از پل بگذران تا کندیِ یکی در کندیِ دیگری گم شود. پیش از آن باید کسی آن سو باشد که فانوس را برگرداند.',
      ],
    }
  }
}

/* ---------- ۷. مُهر دامنه: the order of the six tools ---------- */
const ORDINAL = ['یکم', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم']
export interface MouldOptions { flavor?: number; items?: { id: string; name: string }[]; word?: string }
function seal(r: Rng, level: number, digits: number[], opt: MouldOptions = {}): Made {
  const things = opt.items ?? GEAR, word = opt.word ?? 'ابزار'
  const hung = word === 'ابزار' ? 'آویخته' : 'نشسته', line = word === 'ابزار' ? 'ریسمان' : 'ردیف'
  const n = things.length
  const name = (g: number) => `«${things[g].name}»`
  const perms: number[][] = []
  const go = (p: number[]) => { if (p.length === n) { perms.push(p); return } for (let g = 0; g < n; g++) if (!p.includes(g)) go([...p, g]) }
  go([])
  // order[i] = the tool at place i; at(p, g) = the place of tool g
  const at = (p: number[], g: number) => p.indexOf(g)
  const order = r.pick(perms)
  type Clue = { text: string; holds: (p: number[]) => boolean }
  const pool: Clue[] = []
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) {
      if (x === y) continue
      pool.push({ text: `${name(x)} جایی پیش از ${name(y)} ${hung} است.`, holds: (p) => at(p, x) < at(p, y) })
      if (x < y) {
        pool.push({ text: `${name(x)} و ${name(y)} کنار هم نیستند.`, holds: (p) => Math.abs(at(p, x) - at(p, y)) !== 1 })
        for (let gap = 1; gap <= 3; gap++) pool.push({ text: `میان ${name(x)} و ${name(y)} درست ${fa(gap)} ${word} ${hung} است.`, holds: (p) => Math.abs(at(p, x) - at(p, y)) === gap + 1 })
      }
    }
    for (let k = 0; k < n; k++) pool.push({ text: `${name(x)} در جایگاه ${ORDINAL[k]} نیست.`, holds: (p) => at(p, x) !== k })
    pool.push({ text: `${name(x)} در هیچ‌یک از دو سر ${line} نیست.`, holds: (p) => at(p, x) !== 0 && at(p, x) !== n - 1 })
  }
  const truths = r.shuffle(pool.filter((c) => c.holds(order)))
  const clues: Clue[] = []
  let left = perms
  // the gentle levels say outright where some of them go: three at the first level, two, one, then none
  for (const k of r.sample([...Array(n).keys()], Math.max(0, 4 - level))) {
    const x = order[k]
    const c: Clue = { text: `${name(x)} در جایگاه ${ORDINAL[k]} ${hung} است.`, holds: (p) => p[k] === x }
    clues.push(c)
    left = left.filter((p) => c.holds(p))
  }
  while (left.length > 1) {
    let best: Clue | null = null, bestLeft = left
    for (const c of r.sample(truths.filter((t) => !clues.includes(t)), 6)) {
      const rest = left.filter((p) => c.holds(p))
      if (rest.length < left.length && (!best || rest.length < bestLeft.length)) { best = c; bestLeft = rest }
    }
    if (best) { clues.push(best); left = bestLeft }
  }
  for (const c of [...clues]) {
    const others = clues.filter((x) => x !== c)
    if (perms.filter((p) => others.every((o) => o.holds(p))).length === 1) clues.splice(clues.indexOf(c), 1)
  }
  const code = order.map((g) => digits[g]).join('')
  return {
    view: { kind: 'seal', clues: r.shuffle(clues).map((c) => c.text), items: things.map((g, i) => ({ id: g.id, name: g.name, digit: digits[i] })), word },
    judge: (a) => digitsOnly(a) === code,
    answer: code,
    solution: `${order.map((g) => things[g].name).join('، ')} ← ${code}`,
    hints: [
      `شش جایگاه بکش و برای هر ${word} جایگاه‌هایی را که نمی‌تواند باشد خط بزن.`,
      `سرنخ‌هایی که می‌گویند میان دو ${word} چند ${word} دیگر است کمترین چیدمان را می‌پذیرند. از آن‌ها آغاز کن.`,
    ],
  }
}

const MOULDS: Record<PuzzleKind, (r: Rng, level: number, digits: number[], opt: MouldOptions) => Made> = {
  cipher: (r, level, _d, opt) => cipher(r, level, opt.flavor), lock, scales, guards, skins, bridge, seal,
  paths, ages, cycles: (r, level, _d, opt) => cycles(r, level, opt.flavor), tiles, zebra,
}
export const makePuzzle = (kind: PuzzleKind, r: Rng, level: number, digits: number[], opt: MouldOptions = {}): Made => MOULDS[kind](r, clamp(level, 1, 5), digits, opt)
