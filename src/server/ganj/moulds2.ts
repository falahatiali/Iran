/* Five more puzzle moulds, met from the second khan on: the cheapest way through a field of numbered stones, ages tied
 * to one another, a count known only by what is left over, a tile pattern read from its edges, and who brought what
 * from where. Like the first seven they are made from a seeded generator and a level (1..5), and each is checked to
 * have one answer. Server-only. */
import { fa } from '../../lib/format'
import type { Made } from './puzzles'
import type { Rng } from './rng'

const toLatin = (raw: string) => String(raw ?? '').slice(0, 400)
  .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
const nums = (raw: string) => (toLatin(raw).match(/\d+/g) ?? []).map(Number)
const same = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i])
const PEOPLE = ['رستم', 'اردشیر بابکان', 'آرش', 'گردآفرید', 'شاپور', 'بهرام گور', 'سیاوش', 'آریوبرزن', 'سورنا', 'کاوه', 'زال', 'تهمینه', 'بابک', 'یعقوب لیث', 'فریدون', 'منیژه']

/* ---------- کوره‌راه: the cheapest way down ---------- */
export function paths(r: Rng, level: number): Made {
  const n = [4, 5, 6, 6, 7][level - 1]
  for (let attempt = 0; ; attempt++) {
    const grid: (number | null)[][] = Array.from({ length: n }, () => Array.from({ length: n }, () => r.between(1, 9)))
    if (level >= 4) for (let k = 0; k < n; k++) { const y = r.int(n), x = r.int(n); if (!((y === 0 && x === n - 1) || (y === n - 1 && x === 0))) grid[y][x] = null }
    // cost[y][x]: the cheapest way from this stone to the end (bottom left), stepping down or left
    const cost = grid.map((row) => row.map(() => Infinity))
    for (let y = n - 1; y >= 0; y--) for (let x = 0; x < n; x++) {
      const v = grid[y][x]
      if (v == null) continue
      cost[y][x] = y === n - 1 && x === 0 ? v : v + Math.min(y + 1 < n ? cost[y + 1][x] : Infinity, x > 0 ? cost[y][x - 1] : Infinity)
    }
    const min = cost[0][n - 1]
    if (!Number.isFinite(min)) continue
    // the walk of someone who always takes the lighter stone next: the puzzle is only worth asking if that fails
    let y = 0, x = n - 1, greedy = grid[0][n - 1]!, stuck = false
    while (!(y === n - 1 && x === 0)) {
      const d = y + 1 < n ? grid[y + 1][x] : null, l = x > 0 ? grid[y][x - 1] : null
      if (d == null && l == null) { stuck = true; break }
      if (l == null || (d != null && d <= l)) y++; else x--
      greedy += grid[y][x]!
    }
    if (!stuck && greedy === min && attempt < 60) continue
    const way: number[] = []
    for (y = 0, x = n - 1; ;) {
      way.push(grid[y][x]!)
      if (y === n - 1 && x === 0) break
      const d = y + 1 < n ? cost[y + 1][x] : Infinity, l = x > 0 ? cost[y][x - 1] : Infinity
      if (d <= l) y++; else x--
    }
    return {
      view: { kind: 'paths', grid },
      judge: (a) => same(nums(a), [min]),
      answer: String(min),
      solution: `${fa(min)} (${way.map((v) => fa(v)).join(' + ')})`,
      hints: [
        'از پایان آغاز کن. روی هر سنگ بنویس ارزان‌ترین راه از آن سنگ تا پایان چند است، و سنگ به سنگ به سوی آغاز برگرد.',
        'راهی که در هر گام سبک‌ترین سنگ کناری را برمی‌دارد این‌جا ارزان‌ترین راه نیست.',
      ],
    }
  }
}

/* ---------- سال‌ها: ages tied to one another ---------- */
interface AgeClue { text: string; vars: number[]; holds: (a: number[]) => boolean; plain?: boolean; direct?: boolean }
export function ages(r: Rng, level: number): Made {
  const n = level <= 2 ? 3 : 4
  const max = level <= 1 ? 40 : level <= 3 ? 60 : 80
  const names = r.sample(PEOPLE, n)
  const N = (i: number) => `«${names[i]}»`
  /** how many sets of ages (each from 1 to 99) fit the clues, counted up to two */
  const count = (cs: AgeClue[]) => {
    const order: number[] = []
    while (order.length < n) {
      const next = [...Array(n).keys()].filter((v) => !order.includes(v))
      order.push(next.find((v) => cs.some((c) => c.vars.length === 2 && c.vars.includes(v) && c.vars.some((o) => order.includes(o)))) ?? next[0])
    }
    const due = order.map((_, depth) => cs.filter((c) => c.vars.every((v) => order.indexOf(v) <= depth) && c.vars.some((v) => order.indexOf(v) === depth)))
    const a: number[] = Array(n).fill(0)
    let found = 0, work = 0
    const go = (depth: number) => {
      if (found > 1) return
      if (depth === n) { found++; return }
      for (let v = 1; v <= 99 && found <= 1; v++) { a[order[depth]] = v; if (due[depth].every((c) => c.holds(a))) go(depth + 1) }
      // a search this long means the clues are still loose: say "more than one" and let another clue come
      if ((work += 99) > 150_000) found = 2
    }
    go(0)
    return found
  }
  for (;;) {
    const age = names.map(() => r.between(4, max))
    if (new Set(age).size < n) continue
    const pool: AgeClue[] = []
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const [o, y] = age[i] > age[j] ? [i, j] : [j, i]
      const s = age[i] + age[j], d = age[o] - age[y]
      pool.push({ text: `سن ${N(i)} و ${N(j)} روی هم ${fa(s)} سال است.`, vars: [i, j], holds: (a) => a[i] + a[j] === s, plain: true })
      pool.push({ text: `${N(o)} ${fa(d)} سال از ${N(y)} بزرگ‌تر است.`, vars: [i, j], holds: (a) => a[o] - a[y] === d, plain: true })
      if (age[o] % age[y] === 0) { const k = age[o] / age[y]; pool.push({ text: `سن ${N(o)} ${fa(k)} برابر سن ${N(y)} است.`, vars: [i, j], holds: (a) => a[o] === k * a[y] }) }
      const past = r.shuffle([...Array(Math.max(0, Math.min(30, age[y] - 1))).keys()].map((t) => t + 1)).find((t) => (age[o] - t) % (age[y] - t) === 0 && (age[o] - t) / (age[y] - t) <= 9)
      if (past) { const k = (age[o] - past) / (age[y] - past); pool.push({ text: `${fa(past)} سال پیش، سن ${N(o)} ${fa(k)} برابر سن ${N(y)} بود.`, vars: [i, j], holds: (a) => a[y] > past && a[o] - past === k * (a[y] - past) }) }
      const ahead = r.shuffle([...Array(30).keys()].map((t) => t + 1)).find((t) => (age[o] + t) % (age[y] + t) === 0)
      if (ahead) { const k = (age[o] + ahead) / (age[y] + ahead); pool.push({ text: `${fa(ahead)} سال دیگر، سن ${N(o)} ${fa(k)} برابر سن ${N(y)} خواهد بود.`, vars: [i, j], holds: (a) => a[o] + ahead === k * (a[y] + ahead) }) }
    }
    const total = age.reduce((s, v) => s + v, 0)
    pool.push({ text: `سن همه روی هم ${fa(total)} سال است.`, vars: [...Array(n).keys()], holds: (a) => a.reduce((s, v) => s + v, 0) === total })
    // the higher levels speak of the past and the future first; the plain sums and differences only fill what is left
    const mixed = r.shuffle(pool)
    const ranked = level >= 3 ? [...mixed.filter((c) => !c.plain), ...mixed.filter((c) => c.plain)] : mixed
    const clues: AgeClue[] = []
    if (level <= 1) { const i = r.int(n); clues.push({ text: `${N(i)} ${fa(age[i])} ساله است.`, vars: [i], holds: (a) => a[i] === age[i], direct: true }) }
    for (const c of ranked) { if (count(clues) === 1) break; clues.push(c) }
    if (count(clues) !== 1) continue
    for (const c of [...clues]) { if (c.direct) continue; const rest = clues.filter((x) => x !== c); if (count(rest) === 1) clues.splice(clues.indexOf(c), 1) }
    return {
      view: { kind: 'ages', names, clues: r.shuffle(clues).map((c) => c.text) },
      judge: (a) => same(nums(a), age),
      answer: age.join(' '),
      solution: names.map((name, i) => `${name} ${fa(age[i])}`).join('، '),
      hints: [
        'برای هر نفر یک حرف بگذار و هر سرنخ را به یک برابری بنویس. «سال پیش» یعنی از هر دو سن همان اندازه کم کن.',
        'دو سرنخ را که از همان دو نفر می‌گویند کنار هم بگذار. با دو برابری، هر دو سن پیدا می‌شود.',
      ],
    }
  }
}

/* ---------- شمارِ مانده: a count known by what is left over ---------- */
const MODS = [[3, 4, 5, 7], [3, 4, 5, 7, 9], [5, 7, 8, 9, 11], [7, 8, 9, 11, 13], [7, 9, 11, 13, 16]]
const UNITS = ['پله', 'سنگ', 'سکه']
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)
export function cycles(r: Rng, level: number, flavor = 0): Made {
  const k = level <= 2 ? 2 : level <= 4 ? 3 : 4
  const unit = UNITS[flavor % UNITS.length]
  for (;;) {
    const mods = r.sample(MODS[level - 1], k).sort((a, b) => a - b)
    if (mods.some((a, i) => mods.some((b, j) => i < j && gcd(a, b) !== 1))) continue
    const product = mods.reduce((p, m) => p * m, 1)
    const count = r.between(mods[k - 1] + 3, product - 1)
    const left = mods.map((m) => count % m)
    if (new Set(left).size === 1 || left.filter((v) => v === 0).length > 1) continue
    return {
      view: {
        kind: 'cycles', unit,
        clues: [...mods.map((m, i) => `اگر ${unit}‌ها را ${fa(m)}تا ${fa(m)}تا بشماری، ${left[i] === 0 ? 'چیزی نمی‌ماند' : `${fa(left[i])} ${unit} می‌ماند`}.`), `شمار ${unit}‌ها از ${fa(product)} کمتر است.`],
      },
      judge: (a) => same(nums(a), [count]),
      answer: String(count),
      solution: `${fa(count)} (${mods.map((m, i) => `${fa(count)} = ${fa(Math.floor(count / m))}×${fa(m)} + ${fa(left[i])}`).join('، ')})`,
      hints: [
        'عددهایی را که با بزرگ‌ترین شمارش جور درمی‌آیند پشت سر هم بنویس و هر کدام را با شمارش بعدی بیازمای.',
        'وقتی عددی با دو شمارش جور شد، عدد بعدی به اندازهٔ حاصل‌ضرب آن دو جلوتر است. با همین گام‌ها پیش برو.',
      ],
    }
  }
}

/* ---------- نقش کاشی: a pattern read from its edges ---------- */
const runs = (line: number[]) => { const out: number[] = []; let run = 0; for (const v of [...line, 0]) { if (v) run++; else if (run) { out.push(run); run = 0 } } return out }
export function tiles(r: Rng, level: number): Made {
  const n = [5, 5, 6, 7, 8][level - 1]
  const fill = level <= 1 ? 0.66 : 0.56
  const col = (g: number[][], x: number) => g.map((row) => row[x])
  /** how many patterns fit the edge numbers, counted up to two */
  const count = (rows: number[][], cols: number[][]) => {
    const options = rows.map((clue) => { const fit: number[][] = []; for (let m = 0; m < 1 << n; m++) { const line = [...Array(n).keys()].map((i) => (m >> i) & 1); if (same(runs(line), clue)) fit.push(line) } return fit })
    const g: number[][] = []
    let found = 0
    const fits = (x: number, done: boolean) => {
      const have = runs(col(g, x)), want = cols[x]
      if (done) return same(have, want)
      if (have.length > want.length) return false
      const open = g[g.length - 1][x] === 1
      for (let i = 0; i < have.length; i++) if (i < have.length - 1 || !open ? have[i] !== want[i] : have[i] > want[i]) return false
      return true
    }
    const go = (y: number) => {
      if (found > 1) return
      if (y === n) { found++; return }
      for (const line of options[y]) { g[y] = line; g.length = y + 1; if ([...Array(n).keys()].every((x) => fits(x, y === n - 1))) go(y + 1); if (found > 1) break }
      g.length = y
    }
    go(0)
    return found
  }
  for (let attempt = 0; ; attempt++) {
    const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => (r.int(100) < fill * 100 ? 1 : 0)))
    const rows = grid.map(runs), cols = grid.map((_, x) => runs(col(grid, x)))
    if (rows.some((c) => !c.length) || cols.some((c) => !c.length)) continue
    if (attempt < 80 && count(rows, cols) !== 1) continue
    return {
      view: { kind: 'tiles', rows, cols },
      // any pattern that fits every edge number is right
      judge: (a) => {
        const b = toLatin(a).replace(/[^01]/g, '')
        if (b.length !== n * n || /[2-9]/.test(toLatin(a))) return false
        const g = Array.from({ length: n }, (_, y) => [...b.slice(y * n, y * n + n)].map(Number))
        return g.every((row, y) => same(runs(row), rows[y])) && cols.every((c, x) => same(runs(col(g, x)), c))
      },
      answer: grid.map((row) => row.join('')).join(''),
      solution: grid.map((row) => row.map((v) => (v ? '■' : '□')).join('')).join(' / '),
      hints: [
        'هر عدد کنار یک ردیف، درازای یک رشتهٔ کاشی پُر است و میان دو رشته دست‌کم یک خانهٔ خالی هست. از ردیف‌هایی آغاز کن که عددشان بزرگ است.',
        'اگر رشته‌ای از نیمی از ردیف بلندتر باشد، خانه‌های میانی آن ردیف هر جور بچینی پُر می‌مانند.',
      ],
    }
  }
}

/* ---------- مهمانان: who came from where, with what ---------- */
const CATS = [
  { name: 'شهر', items: ['استخر', 'تیسفون', 'هگمتانه', 'شوش', 'ری', 'نیشابور', 'بلخ'], did: (x: string) => `از ${x} آمده است`, didnt: (x: string) => `از ${x} نیامده است`, who: (x: string) => `آن‌که از ${x} آمده` },
  { name: 'ارمغان', items: ['جام', 'شمشیر', 'انگشتر', 'کمان', 'درفش', 'اسب'], did: (x: string) => `${x} آورده است`, didnt: (x: string) => `${x} نیاورده است`, who: (x: string) => `آن‌که ${x} آورده` },
  { name: 'روز', items: ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه'], did: (x: string) => `روز ${x} رسیده است`, didnt: (x: string) => `روز ${x} نرسیده است`, who: (x: string) => `آن‌که روز ${x} رسیده` },
]
const SHAPES: [number, number][] = [[3, 2], [4, 2], [4, 3], [5, 2], [4, 3]]
export function zebra(r: Rng, level: number): Made {
  const [n, c] = SHAPES[level - 1]
  const people = r.sample(PEOPLE, n)
  const cats = CATS.slice(0, c).map((cat) => ({ ...cat, items: r.sample(cat.items, n) }))
  const perms: number[][] = []
  const build = (p: number[]) => { if (p.length === n) { perms.push(p); return } for (let v = 0; v < n; v++) if (!p.includes(v)) build([...p, v]) }
  build([])
  // a world: for each category, the item of each person
  let worlds: number[][][] = perms.map((p) => [p])
  for (let i = 1; i < c; i++) worlds = worlds.flatMap((w) => perms.map((p) => [...w, p]))
  const truth = cats.map(() => r.pick(perms))
  type Clue = { text: string; holds: (w: number[][]) => boolean }
  const pool: Clue[] = []
  for (let k = 0; k < c; k++) for (let x = 0; x < n; x++) {
    for (let p = 0; p < n; p++) {
      if (level <= 3) pool.push({ text: `«${people[p]}» ${cats[k].did(cats[k].items[x])}.`, holds: (w) => w[k][p] === x })
      pool.push({ text: `«${people[p]}» ${cats[k].didnt(cats[k].items[x])}.`, holds: (w) => w[k][p] !== x })
    }
    for (let j = 0; j < c; j++) for (let y = 0; y < n; y++) {
      if (j === k) continue
      if (k < j) pool.push({ text: `${cats[k].who(cats[k].items[x])}، ${cats[j].did(cats[j].items[y])}.`, holds: (w) => w[j][w[k].indexOf(x)] === y })
      pool.push({ text: `${cats[k].who(cats[k].items[x])}، ${cats[j].didnt(cats[j].items[y])}.`, holds: (w) => w[j][w[k].indexOf(x)] !== y })
    }
  }
  const truths = r.shuffle(pool.filter((q) => q.holds(truth)))
  const clues: Clue[] = []
  let left = worlds
  while (left.length > 1) {
    let best: Clue | null = null, bestLeft = left
    for (const q of r.sample(truths.filter((t) => !clues.includes(t)), 6)) {
      const rest = left.filter((w) => q.holds(w))
      if (rest.length < left.length && (!best || rest.length < bestLeft.length)) { best = q; bestLeft = rest }
    }
    if (best) { clues.push(best); left = bestLeft }
  }
  if (level >= 3) for (const q of [...clues]) {
    const others = clues.filter((x) => x !== q)
    let fit = 0
    for (const w of worlds) { if (others.every((o) => o.holds(w)) && ++fit > 1) break }
    if (fit === 1) clues.splice(clues.indexOf(q), 1)
  }
  const code = people.map((_, p) => truth.map((t) => t[p]).join('')).join('')
  return {
    view: { kind: 'zebra', people, cats: cats.map((cat) => ({ name: cat.name, items: cat.items })), clues: r.shuffle(clues).map((q) => q.text) },
    judge: (a) => toLatin(a).replace(/\D/g, '') === code,
    answer: code,
    solution: people.map((name, p) => `${name}: ${cats.map((cat, k) => cat.items[truth[k][p]]).join('، ')}`).join(' / '),
    hints: [
      'جدولی بکش: نام‌ها در ردیف و هر شهر و ارمغان در ستون. هر سرنخ را با یک ضربدر یا یک نشان در جدول بگذار.',
      'هر چیز فقط از آنِ یک نفر است. وقتی خانه‌ای نشان خورد، بقیهٔ آن ردیف و آن ستون ضربدر می‌خورد.',
    ],
  }
}
