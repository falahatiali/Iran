/* The invitation to a class as an image: the class's name, its teacher when one is written, how many lessons
 * wait, and where to come. Words and drawn shapes only. Four sizes. Pure: text measuring is injected. */
import { star, text, GOLD, IVORY, TEAL, type Measure } from './card'
import { CLASS_SIZES, type ClassSize } from '../class/model'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })
const f = (n: number) => n.toFixed(1)
const NIGHT = '#0b1424'

/** an open book, drawn */
function book(cx: number, cy: number, r: number): string {
  const page = (s: number) => `<path d="M0 ${f(-r * 0.42)}C${f(s * r * 0.3)} ${f(-r * 0.62)} ${f(s * r * 0.7)} ${f(-r * 0.62)} ${f(s * r)} ${f(-r * 0.46)}L${f(s * r)} ${f(r * 0.44)}C${f(s * r * 0.7)} ${f(r * 0.28)} ${f(s * r * 0.3)} ${f(r * 0.28)} 0 ${f(r * 0.5)}Z" fill="${IVORY}" fill-opacity="0.1" stroke="${GOLD}" stroke-width="${f(r * 0.035)}" stroke-linejoin="round"/>`
  const lines = [-0.22, -0.04, 0.14].map((dy) => [-1, 1].map((s) => `<path d="M${f(s * r * 0.18)} ${f(r * dy)}C${f(s * r * 0.4)} ${f(r * (dy - 0.1))} ${f(s * r * 0.62)} ${f(r * (dy - 0.1))} ${f(s * r * 0.84)} ${f(r * (dy - 0.02))}" fill="none" stroke="${GOLD}" stroke-opacity="0.55" stroke-width="${f(r * 0.022)}" stroke-linecap="round"/>`).join('')).join('')
  return `<g transform="translate(${f(cx)} ${f(cy)})">${page(-1)}${page(1)}${lines}</g>`
}

export function classCardSvg(c: { code: string; title: string; teacher: string | null; lessons: number }, size: ClassSize, measure: Measure): string {
  const { w: W, h: H } = CLASS_SIZES[size]
  const wide = size === 'wide'
  const k = wide ? 0.6 : size === 'story' ? 1.2 : size === 'post' ? 1 : 0.84
  const z = (n: number) => n * k
  const cx = W / 2
  const width = W - 2 * z(wide ? 150 : 110)
  const fit = (s: string, sz: number) => { let x = sz; while (x > sz * 0.45 && measure(s, 'black', x) > width) x -= 2; return x }

  const art = z(wide ? 170 : 300)
  const teacher = c.teacher ? `با ${c.teacher}` : ''
  const count = c.lessons > 0 ? `${fa(c.lessons)} درس آماده است` : 'درس‌ها در راه‌اند'
  const block = art + z(44) * 2 + z(110) * 1.5 + (teacher ? z(48) * 1.9 : 0) + z(48) * 2 + z(52) * 2.4
  let y = Math.max(z(40), (H - z(wide ? 30 : 60) - block) / 2)

  const parts: string[] = [`<defs><radialGradient id="glow" cx="50%" cy="32%" r="80%"><stop offset="0" stop-color="#1c3a52"/><stop offset="0.55" stop-color="#141c3a"/><stop offset="1" stop-color="${NIGHT}"/></radialGradient></defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<rect x="18" y="18" width="${W - 36}" height="${H - 36}" rx="26" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="2"/>`]
  for (const [sx, sy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) parts.push(star(sx, sy, z(22), GOLD, 0.4))

  parts.push(book(cx, y + art * 0.5, art * 0.56))
  y += art + z(44)
  parts.push(text(cx, y, 'کلاس تاریخ ایران', 'bold', z(44), TEAL, 'middle'))
  y += z(44) + z(110)
  const title = `«${c.title}»`
  parts.push(text(cx, y, title, 'black', fit(title, z(110)), IVORY, 'middle'))
  y += z(110) * 0.5
  if (teacher) { y += z(48) * 1.4; parts.push(text(cx, y, teacher, 'bold', z(48), IVORY, 'middle', 0.85)); y += z(48) * 0.5 }
  y += z(48) * 1.5
  parts.push(text(cx, y, count, 'bold', z(48), GOLD, 'middle'))
  y += z(48) * 0.5 + z(52) * 1.7
  // the address is Latin: drawn left to right on its own line
  parts.push(`<text x="${f(cx)}" y="${f(y)}" direction="ltr" text-anchor="middle" font-family="Vazirmatn" font-weight="700" font-size="${f(z(52))}" fill="${IVORY}">iiraan.com/class/${c.code}</text>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('\n')}</svg>`
}
