import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { glyphsText, toOldPersian } from '../../lib/cuneiform'
import './cuneiform.css'

const EXAMPLES = ['کوروش', 'داریوش', 'خشایارشا', 'مریم', 'Arash']

export function CuneiformPage() {
  const [name, setName] = useState('کوروش')
  const [copied, setCopied] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get('n')
    if (n) setName(n.slice(0, 40))
  }, [])

  const glyphs = useMemo(() => toOldPersian(name), [name])
  const text = glyphsText(glyphs)

  const set = (v: string) => {
    setName(v)
    const u = new URL(window.location.href)
    if (v.trim()) u.searchParams.set('n', v.trim()); else u.searchParams.delete('n')
    window.history.replaceState(null, '', u)
  }

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* the text can still be selected by hand */ }
  }

  const download = async () => {
    const c = canvasRef.current
    if (!c || !text) return
    await document.fonts.load("96px 'Noto Sans Old Persian'", text)
    const ctx = c.getContext('2d')
    if (!ctx) return
    const size = 96
    ctx.font = `${size}px 'Noto Sans Old Persian'`
    const w = Math.max(640, Math.ceil(ctx.measureText(text).width) + 160)
    c.width = w; c.height = 360
    ctx.fillStyle = '#1b1510'; ctx.fillRect(0, 0, c.width, c.height)
    ctx.strokeStyle = '#d9b45a'; ctx.lineWidth = 4; ctx.strokeRect(16, 16, c.width - 32, c.height - 32)
    ctx.font = `${size}px 'Noto Sans Old Persian'`
    ctx.fillStyle = '#f6efe1'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(text, c.width / 2, 160)
    ctx.font = "26px 'Vazirmatn', sans-serif"
    ctx.fillStyle = '#d9b45a'
    ctx.fillText(`${name.trim()}، به خط میخی پارسی باستان · iiraan.com`, c.width / 2, 290)
    const a = document.createElement('a')
    a.download = 'name-in-old-persian.png'
    a.href = c.toDataURL('image/png')
    a.click()
  }

  return (
    <div className="cu mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="cu-kicker">ابزار</p>
        <h1 className="cu-h1">نامت را به خط میخی بنویس</h1>
        <p className="cu-lede">داریوش بزرگ حدود ۵۲۰ پیش از میلاد خط میخی پارسی باستان را برای نوشتن سنگ‌نبشته‌هایش ساخت. نامت را بنویس تا ببینی در آن خط چگونه نوشته می‌شد.</p>
      </header>

      <label className="cu-label" htmlFor="cu-name">نام تو</label>
      <input id="cu-name" className="cu-input" value={name} onChange={(e) => set(e.target.value)} maxLength={40} autoComplete="off" spellCheck={false} placeholder="نام به فارسی یا لاتین" />
      <div className="cu-ex" aria-label="نمونه‌ها">
        {EXAMPLES.map((x) => <button key={x} type="button" className="cu-chip" onClick={() => set(x)}>{x}</button>)}
      </div>

      <section className="cu-out" aria-live="polite">
        {glyphs.length ? (
          <>
            <p className="cu-signs" dir="ltr" lang="peo" aria-label={`نام ${name.trim()} به خط میخی پارسی باستان`}>{text}</p>
            <p className="cu-rom" dir="ltr">{glyphs.map((g) => g.rom).join(' ')}</p>
          </>
        ) : <p className="cu-empty">نامی بنویس تا نشانه‌ها پیدا شوند.</p>}
      </section>

      <div className="cu-row">
        <button type="button" className="cu-btn" onClick={download} disabled={!glyphs.length}>گرفتن تصویر</button>
        <button type="button" className="cu-btn" onClick={copy} disabled={!glyphs.length}>{copied ? 'رونوشت شد' : 'رونوشت نشانه‌ها'}</button>
      </div>
      <canvas ref={canvasRef} hidden />

      <section className="cu-how">
        <h2>این نوشته چگونه ساخته می‌شود؟</h2>
        <p>خط پارسی باستان سی‌وشش نشانهٔ هجایی دارد: سه نشانهٔ واکه («آ»، «ای»، «او») و نشانهٔ هر همخوان همراه با «ـَ» که بعضی از آن‌ها شکل ویژه برای «ای» یا «او» هم دارند. جدا کردن واژه‌ها با یک خط کج است و نوشتن از چپ به راست.</p>
        <p>واکه‌های بلند نشانه را تکرار می‌کنند؛ برای نمونه «کوروش» در سنگ‌نبشته‌ها <bdo dir="ltr">ku-u-ru-u-ša</bdo> نوشته می‌شد.</p>
        <p className="cu-note">این یک تقریب از آوای نام امروزی تو است، نه متنی تاریخی. زبان فارسی امروز آوا و واکه‌هایی دارد که در پارسی باستان نبود و نویسندگان کهن ممکن بود همان نام را با املایی دیگر بنویسند. قاعده‌ها از کتاب Kent، «پارسی باستان» (۱۹۵۳) است.</p>
        <p>برای دیدن سندهای راستین: <Link to="/inscriptions/$slug" params={{ slug: 'bisotun' }}>کتیبهٔ بیستون</Link>، <Link to="/primary/$slug" params={{ slug: 'bisotun-darius' }}>سند بخوان: بیستون</Link> و <Link to="/languages">زبان‌ها و خط‌ها</Link>.</p>
      </section>
    </div>
  )
}
