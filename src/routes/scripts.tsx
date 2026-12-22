import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  SCRIPT_EVOLUTION,
  SCRIPT_PRESETS,
  transliteratePersian,
} from '../data/scripts'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/scripts')({
  head: () =>
    seo({
      title: 'کتیبه‌نگار و آزمایشگاه خط ایرانی — میخی، پهلوی، اوستایی، کوفی و نستعلیق',
      description: 'نام یا جملهٔ خود را بنویسید و نگارش آن را روی لوح میخی هخامنشی، پهلوی ساسانی، اوستایی، کوفی و نستعلیق ببینید و کارت تصویری دانلود کنید.',
      path: '/scripts',
    }),
  component: ScriptsStudioPage,
})

type ExportScriptKey = 'all' | 'cuneiform' | 'pahlavi' | 'avestan' | 'kufic' | 'nastaliq'

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildTabletSvg(input: string, cuneiform: string, pahlavi: string, avestan: string, latin: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="680" viewBox="0 0 1080 680">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#17141f"/>
      <stop offset="55%" stop-color="#0f1f4b"/>
      <stop offset="100%" stop-color="#070d1f"/>
    </linearGradient>
    <linearGradient id="clay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3c2b1e"/>
      <stop offset="100%" stop-color="#261b12"/>
    </linearGradient>
  </defs>
  <rect width="1080" height="680" fill="url(#bg)"/>
  <rect x="28" y="28" width="1024" height="624" rx="28" fill="none" stroke="#d9b45a" stroke-opacity="0.55" stroke-width="2.5"/>
  <rect x="44" y="44" width="992" height="592" rx="20" fill="none" stroke="#2ec4b6" stroke-opacity="0.3" stroke-width="1.2"/>
  <text x="540" y="96" text-anchor="middle" fill="#d9b45a" font-size="22" font-family="Vazirmatn, sans-serif" font-weight="700">کتیبه‌نگار تاریخ ایران</text>
  <text x="540" y="158" text-anchor="middle" fill="#f6efe1" font-size="48" font-family="Vazirmatn, sans-serif" font-weight="900">${escapeXml(input)}</text>
  <rect x="84" y="196" width="912" height="128" rx="18" fill="url(#clay)" stroke="#d9b45a" stroke-opacity="0.45" stroke-width="1.5"/>
  <text x="540" y="232" text-anchor="middle" fill="#f2d68b" font-size="16" font-family="Vazirmatn, sans-serif">خط میخی پارسی باستان (هخامنشی)</text>
  <text x="540" y="282" text-anchor="middle" fill="#f6efe1" font-size="38" font-family="serif">${escapeXml(cuneiform)}</text>
  <text x="540" y="312" text-anchor="middle" fill="#d9b45a" font-size="15" font-family="sans-serif">${escapeXml(latin)}</text>
  <rect x="84" y="346" width="440" height="122" rx="16" fill="#0d1734" stroke="#2ec4b6" stroke-opacity="0.4" stroke-width="1.5"/>
  <text x="304" y="382" text-anchor="middle" fill="#9be7df" font-size="16" font-family="Vazirmatn, sans-serif">پهلوی کتیبه‌ای ساسانی</text>
  <text x="304" y="438" text-anchor="middle" fill="#f6efe1" font-size="34" font-family="serif">${escapeXml(pahlavi)}</text>
  <rect x="556" y="346" width="440" height="122" rx="16" fill="#0d1734" stroke="#d9b45a" stroke-opacity="0.4" stroke-width="1.5"/>
  <text x="776" y="382" text-anchor="middle" fill="#f2d68b" font-size="16" font-family="Vazirmatn, sans-serif">خط اوستایی (دین‌دبیره)</text>
  <text x="776" y="438" text-anchor="middle" fill="#f6efe1" font-size="34" font-family="serif">${escapeXml(avestan)}</text>
  <text x="540" y="540" text-anchor="middle" fill="#f6efe1" fill-opacity="0.8" font-size="18" font-family="Vazirmatn, sans-serif">پنج خط ماندگار در تاریخ ۲۵۰۰ سالهٔ نوشتار ایران</text>
  <text x="540" y="608" text-anchor="middle" fill="#d9b45a" font-size="20" font-family="sans-serif" font-weight="700">iiraan.com/scripts</text>
</svg>`
}

function ScriptsStudioPage() {
  const [text, setText] = useState('ایران')
  const [activeStageId, setActiveStageId] = useState<string>(SCRIPT_EVOLUTION[1].id)
  const [exportChoice, setExportChoice] = useState<ExportScriptKey>('all')
  const [exportNotice, setExportNotice] = useState('')

  const result = useMemo(() => transliteratePersian(text), [text])
  const activeStage = useMemo(
    () => SCRIPT_EVOLUTION.find((s) => s.id === activeStageId) ?? SCRIPT_EVOLUTION[0],
    [activeStageId],
  )

  const handleDownloadSvg = () => {
    const svg = buildTabletSvg(
      result.input,
      result.cuneiform,
      result.pahlavi,
      result.avestan,
      result.cuneiformLatin,
    )
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `iiraan-script-${result.input.replace(/\s+/g, '-')}.svg`
    a.click()
    URL.revokeObjectURL(url)
    setExportNotice('نسخهٔ برداری (SVG) لوح پنج‌خطه آماده و ذخیره شد.')
  }

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas')
    canvas.width = 1080
    canvas.height = 680
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const grad = ctx.createLinearGradient(0, 0, 1080, 680)
    grad.addColorStop(0, '#17141f')
    grad.addColorStop(0.55, '#0f1f4b')
    grad.addColorStop(1, '#070d1f')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 1080, 680)

    ctx.strokeStyle = 'rgba(217, 180, 90, 0.65)'
    ctx.lineWidth = 3
    ctx.strokeRect(28, 28, 1024, 624)

    ctx.strokeStyle = 'rgba(46, 196, 182, 0.35)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(44, 44, 992, 592)

    ctx.textAlign = 'center'
    ctx.fillStyle = '#d9b45a'
    ctx.font = 'bold 22px Vazirmatn, sans-serif'
    ctx.fillText('کتیبه‌نگار و آزمایشگاه خط ایرانی', 540, 94)

    ctx.fillStyle = '#f6efe1'
    ctx.font = '900 46px Vazirmatn, sans-serif'
    ctx.fillText(result.input, 540, 160)

    const blocks: { title: string; value: string; y: number }[] =
      exportChoice === 'all'
        ? [
            { title: 'میخی پارسی باستان (هخامنشی)', value: result.cuneiform, y: 265 },
            { title: 'پهلوی کتیبه‌ای ساسانی', value: result.pahlavi, y: 390 },
            { title: 'خط اوستایی (دین‌دبیره)', value: result.avestan, y: 505 },
          ]
        : exportChoice === 'cuneiform'
          ? [{ title: 'میخی پارسی باستان (هخامنشی)', value: result.cuneiform, y: 360 }]
          : exportChoice === 'pahlavi'
            ? [{ title: 'پهلوی کتیبه‌ای ساسانی', value: result.pahlavi, y: 360 }]
            : exportChoice === 'avestan'
              ? [{ title: 'خط اوستایی (دین‌دبیره)', value: result.avestan, y: 360 }]
              : exportChoice === 'kufic'
                ? [{ title: 'کوفی هندسی ایرانی', value: result.kufic, y: 360 }]
                : [{ title: 'خط فارسی و نستعلیق', value: result.nastaliq, y: 360 }]

    for (const b of blocks) {
      ctx.fillStyle = '#f2d68b'
      ctx.font = '600 18px Vazirmatn, sans-serif'
      ctx.fillText(b.title, 540, b.y - 36)
      ctx.fillStyle = '#f6efe1'
      ctx.font = '700 40px Vazirmatn, serif'
      ctx.fillText(b.value, 540, b.y + 12)
    }

    ctx.fillStyle = '#d9b45a'
    ctx.font = 'bold 20px sans-serif'
    ctx.fillText('iiraan.com/scripts', 540, 614)

    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = `iiraan-script-${result.input.replace(/\s+/g, '-')}.png`
    a.click()
    setExportNotice('کارت تصویری (PNG) با موفقیت ساخته و دانلود شد.')
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
          آزمایشگاه خط و کتیبه‌نگاری · ۵ خط ماندگار ایران
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
          کتیبه‌نگار و آزمایشگاه خط ایرانی
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
          نام یا جملهٔ فارسی خود را بنویسید و در همان لحظه نگارش آن را روی لوح گلی میخی هخامنشی، کتیبهٔ سنگی پهلوی
          ساسانی، خط آوایی اوستایی، کوفی هندسی ایرانی و قاب تذهیب فارسی ببینید و به‌صورت کارت تصویری ذخیره کنید.
        </p>

        {/* Input + Presets */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <label htmlFor="script-studio-input" className="mb-2 block text-xs font-bold text-gold">
              نام یا عبارت فارسی خود را بنویسید (حداکثر ۴۸ نویسه):
            </label>
            <input
              id="script-studio-input"
              data-testid="scripts-input"
              type="text"
              maxLength={48}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="مثلاً: ایران، آزادی، کوروش، سارا..."
              className="w-full rounded-2xl border border-gold/35 bg-canvas/80 px-4 py-3 text-lg font-bold text-ink placeholder:text-ink-soft/60 focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {SCRIPT_PRESETS.map((preset) => {
              const active = result.input === preset.persian
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setText(preset.persian)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-ink/15 bg-canvas/50 text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {preset.persian}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* 5 Live Script Cards */}
      <section aria-label="نمایش زنده در پنج خط ایرانی" className="mb-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* 1. Old Persian Cuneiform */}
        <article
          data-testid="script-card-cuneiform"
          className="rounded-3xl border border-gold/35 bg-gradient-to-br from-[#3a281c] via-[#2b1e15] to-[#1d140e] p-6 text-ivory shadow-lg lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-gold-bright">
                ۱ · لوح گلی و سنگ‌نبشته
              </span>
              <h2 className="mt-2 text-lg font-extrabold text-ivory sm:text-xl">
                خط میخی پارسی باستان (هخامنشی)
              </h2>
            </div>
            <span className="rounded-lg border border-gold/30 bg-black/25 px-3 py-1 text-xs text-gold-bright">
              چپ به راست · نیمه‌هجایی
            </span>
          </div>

          <div
            dir="ltr"
            data-testid="cuneiform-output"
            className="mt-5 overflow-x-auto rounded-2xl border border-gold/25 bg-black/30 px-5 py-6 text-center text-3xl tracking-widest text-gold-bright sm:text-5xl"
          >
            {result.cuneiform}
          </div>
          <p className="mt-3 text-center text-xs font-semibold tracking-wider text-ivory/80" dir="ltr">
            {result.cuneiformLatin}
          </p>
          <p className="mt-3 text-xs leading-6 text-ivory/85 sm:text-sm">
            {result.cuneiformNote}
          </p>

          {/* Syllable breakdown */}
          {result.syllables.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-gold-bright">
                تفکیک هجا به هجا و نشانهٔ یونیکد:
              </p>
              <div className="flex flex-wrap gap-2">
                {result.syllables.map((tok, idx) => (
                  <div
                    key={`${tok.persian}-${idx}`}
                    className="flex flex-col items-center rounded-xl border border-gold/25 bg-black/35 px-3 py-2 text-center"
                  >
                    <span className="text-xl text-gold-bright" dir="ltr">{tok.sign}</span>
                    <span className="mt-1 text-xs font-bold text-ivory">{tok.persian}</span>
                    <span className="text-[11px] text-ivory/70" dir="ltr">{tok.latin}</span>
                    <span className="text-[10px] text-gold/75" dir="ltr">{tok.unicode}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* 2. Inscriptional Pahlavi */}
        <article
          data-testid="script-card-pahlavi"
          className="rounded-3xl border border-turquoise/30 bg-gradient-to-b from-surface/95 to-surface/70 p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-turquoise/15 px-3 py-1 text-xs font-bold text-turquoise">
              ۲ · نقش‌برجستهٔ ساسانی
            </span>
            <span className="text-xs text-ink-soft">راست به چپ · ابجد</span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-ink">
            پهلوی کتیبه‌ای ساسانی
          </h2>
          <div
            dir="rtl"
            data-testid="pahlavi-output"
            className="mt-4 overflow-x-auto rounded-2xl border border-ink/15 bg-canvas/70 px-4 py-6 text-center text-3xl tracking-widest text-ink sm:text-4xl"
          >
            {result.pahlavi}
          </div>
          <p className="mt-3 text-xs leading-6 text-ink-soft">
            خط رسمی سنگ‌نبشته‌های نقش رستم و کعبهٔ زردشت؛ مانند خط آرامی بیشتر هم‌خوان‌ها را می‌نویسد و واکه‌های کوتاه
            از سیاق خوانده می‌شوند.
          </p>
        </article>

        {/* 3. Avestan */}
        <article
          data-testid="script-card-avestan"
          className="rounded-3xl border border-gold/30 bg-gradient-to-b from-surface/95 to-surface/70 p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
              ۳ · دست‌نویس دین‌دبیره
            </span>
            <span className="text-xs text-ink-soft">راست به چپ · تمام‌آوایی</span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-ink">
            خط اوستایی (دین‌دبیره)
          </h2>
          <div
            dir="rtl"
            data-testid="avestan-output"
            className="mt-4 overflow-x-auto rounded-2xl border border-gold/25 bg-canvas/70 px-4 py-6 text-center text-3xl tracking-wider text-ink sm:text-4xl"
          >
            {result.avestan}
          </div>
          <p className="mt-3 text-xs leading-6 text-ink-soft">
            ابداع روزگار ساسانی برای ثبت دقیق تمامی واکه‌ها و هم‌خوان‌های اوستا؛ یکی از کامل‌ترین الفباهای آوایی جهان
            باستان.
          </p>
        </article>

        {/* 4. Early Iranian Kufic */}
        <article className="rounded-3xl border border-turquoise/35 bg-gradient-to-br from-[#0d2238] to-[#081524] p-6 text-ivory">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-turquoise/20 px-3 py-1 text-xs font-bold text-turquoise-soft">
              ۴ · کاشی‌کاری و معماری
            </span>
            <span className="text-xs text-ivory/75">کوفی بنایی / ایرانی</span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-ivory">
            کوفی هندسی ایرانی
          </h2>
          <div className="mt-4 rounded-2xl border-2 border-turquoise/45 bg-[#07111f] p-5 text-center shadow-inner">
            <div className="border border-gold/40 px-4 py-5">
              <p className="break-words text-2xl font-black tracking-[0.18em] text-turquoise-soft sm:text-3xl">
                {result.kufic}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-6 text-ivory/80">
            سبک زاویه‌دار و هندسی که در سده‌های چهارم تا ششم هجری بر سردر مساجد، مناره‌ها و سفال‌های نیشابور و اصفهان
            به اوج رسید.
          </p>
        </article>

        {/* 5. Modern Persian / Illuminated Nastaliq Card */}
        <article className="rounded-3xl border border-gold/40 bg-gradient-to-br from-[#1f1828] via-[#171220] to-[#0f0c16] p-6 text-ivory">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-gold/20 px-3 py-1 text-xs font-bold text-gold-bright">
              ۵ · قاب تذهیب و خوشنویسی
            </span>
            <span className="text-xs text-ivory/75">نستعلیق و فارسی نو</span>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-ivory">
            خط فارسی و جلوهٔ خوشنویسی
          </h2>
          <div className="mt-4 rounded-2xl border border-gold/50 bg-gradient-to-b from-gold/10 to-transparent p-5 text-center">
            <div className="rounded-xl border border-gold/30 px-4 py-5">
              <p className="break-words text-3xl font-extrabold leading-relaxed text-gold-bright sm:text-4xl">
                {result.nastaliq}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-6 text-ivory/80">
            نستعلیق به‌عنوان «عروس خطوط اسلامی» در سدهٔ هشتم هجری در ایران شکل گرفت و زبان شعر حافظ، سعدی و فردوسی را
            ماندگار کرد.
          </p>
        </article>
      </section>

      {/* Download Studio */}
      <section
        aria-label="ساخت و دانلود کارت تصویری"
        className="mb-10 rounded-3xl border border-gold/25 bg-surface/80 p-6"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-ink">
              کارت کتیبهٔ خود را ذخیره و همرسانی کنید
            </h2>
            <p className="mt-1 text-xs leading-6 text-ink-soft sm:text-sm">
              خروجی مستقیم روی مرورگر شما (بدون ارسال داده به سرور) با قاب گلی–طلایی و نشانی iiraan.com ساخته می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="انتخاب خط برای خروجی تصویر"
              value={exportChoice}
              onChange={(e) => setExportChoice(e.target.value as ExportScriptKey)}
              className="rounded-xl border border-ink/20 bg-canvas px-3 py-2 text-xs font-semibold text-ink"
            >
              <option value="all">لوح کامل پنج‌خطه</option>
              <option value="cuneiform">فقط میخی هخامنشی</option>
              <option value="pahlavi">فقط پهلوی ساسانی</option>
              <option value="avestan">فقط خط اوستایی</option>
              <option value="kufic">فقط کوفی ایرانی</option>
              <option value="nastaliq">فقط فارسی و تذهیب</option>
            </select>
            <button
              type="button"
              onClick={handleDownloadPng}
              className="rounded-xl bg-gold px-4 py-2 text-xs font-extrabold text-night transition hover:bg-gold-bright"
            >
              دانلود کارت PNG
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-bold text-gold transition hover:bg-gold/20"
            >
              دانلود برداری SVG
            </button>
          </div>
        </div>
        {exportNotice && (
          <p role="status" className="mt-3 text-xs font-semibold text-turquoise">
            {exportNotice}
          </p>
        )}
      </section>

      {/* Script Evolution Explorer */}
      <section aria-label="سیر تحول خط در ایران" className="mb-10 rounded-3xl border border-ink/15 bg-surface/75 p-6">
        <p className="text-xs font-bold text-gold">سفر ۲۵۰۰ سالهٔ نوشتار در فلات ایران</p>
        <h2 className="mt-1 text-xl font-extrabold text-ink sm:text-2xl">
          خط در ایران چگونه دگرگون شد؟
        </h2>

        <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="مراحل تحول خط">
          {SCRIPT_EVOLUTION.map((stage) => {
            const active = stage.id === activeStage.id
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveStageId(stage.id)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'border-gold bg-gold/20 text-gold'
                    : 'border-ink/15 bg-canvas/50 text-ink-soft hover:border-gold/40 hover:text-ink'
                }`}
              >
                {stage.title}
              </button>
            )
          })}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border border-gold/20 bg-canvas/60 p-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <p className="text-xs font-bold text-turquoise">{activeStage.period}</p>
            <h3 className="mt-1 text-lg font-extrabold text-ink">{activeStage.title}</h3>
            <p className="mt-2 text-sm leading-7 text-ink-soft">{activeStage.description}</p>
            <div className="mt-4 rounded-xl border border-ink/12 bg-surface/70 p-4">
              <p className="text-xs font-bold text-gold">شواهد تاریخی و سند ماندگار</p>
              <p className="mt-1 text-xs font-semibold text-ink">{activeStage.famousInscription}</p>
              <p className="mt-1.5 text-xs leading-6 text-ink-soft">{activeStage.historicalEvidence}</p>
              <p className="mt-2 text-[11px] text-ink-soft/80">منبع: {activeStage.source}</p>
            </div>
          </div>
          <div className="flex flex-col items-center justify-center rounded-2xl border border-gold/25 bg-surface/85 p-5 text-center">
            <span className="text-xs font-semibold text-gold">نمونهٔ خط این دوره</span>
            <p
              dir={activeStage.direction}
              className="mt-4 break-words text-2xl font-bold text-ink sm:text-3xl"
            >
              {activeStage.scriptSample}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs">
              <Link to="/inscriptions" className="text-turquoise underline underline-offset-4 hover:text-gold">
                مشاهدهٔ سنگ‌نبشته‌ها
              </Link>
              <span className="text-ink-soft">·</span>
              <Link to="/cuneiform" className="text-turquoise underline underline-offset-4 hover:text-gold">
                پوستر نام به میخی
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
