import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  DASTGAHS,
  FIVE_AVAZES,
  INSTRUMENTS,
  INSTRUMENT_FAMILIES,
  MUSIC_EVIDENCE_NOTES,
  MUSIC_TIMELINE,
  type DastgahNote,
  type InstrumentFamily,
} from '../data/music'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

export const Route = createFileRoute('/music')({
  head: () =>
    seo({
      title: 'موزهٔ شنیداری موسیقی و سازهای ایران — هفت دستگاه و ردیف',
      description: "موزهٔ شنیداری موسیقی و سازهای ایران: آزمایشگاه صوتی هفت دستگاه با فواصل کُرن و سُری، سیر تاریخی از باربد تا میرزا عبدالله و گالری ۹ ساز اصیل ایرانی.",
      path: '/music',
    }),
  component: MusicPage,
})

function MusicPage() {
  const [selectedDastgahId, setSelectedDastgahId] = useState<string>(DASTGAHS[0].id)
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null)
  const [isPlayingPhrase, setIsPlayingPhrase] = useState(false)
  const [audioNote, setAudioNote] = useState<string | null>(null)
  const [familyFilter, setFamilyFilter] = useState<InstrumentFamily | 'همه'>('همه')

  const audioCtxRef = useRef<AudioContext | null>(null)
  const timersRef = useRef<number[]>([])

  const dastgah = useMemo(
    () => DASTGAHS.find((d) => d.id === selectedDastgahId) ?? DASTGAHS[0],
    [selectedDastgahId],
  )

  const filteredInstruments = useMemo(
    () => (familyFilter === 'همه' ? INSTRUMENTS : INSTRUMENTS.filter((i) => i.family === familyFilter)),
    [familyFilter],
  )

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id)
    timersRef.current = []
    setIsPlayingPhrase(false)
  }, [])

  useEffect(() => {
    return () => {
      clearTimers()
      try {
        audioCtxRef.current?.close()
      } catch {
        // Ignore close errors in restricted environments
      }
    }
  }, [clearTimers])

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      if (!audioCtxRef.current) audioCtxRef.current = new Ctx()
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {})
      }
      return audioCtxRef.current
    } catch {
      return null
    }
  }, [])

  /** Synthesizes a warm plucked-string (tar/setar/tanbur-like) tone at the exact microtonal frequency. */
  const playTone = useCallback(
    (freqHz: number, durationSec = 0.72) => {
      const ctx = ensureAudioContext()
      if (!ctx) {
        setAudioNote('مرورگر فعلی خروجی صدا ندارد؛ نسبت‌های دقیق فرکانس و سنت روی هر نت قابل مشاهده است.')
        return
      }
      try {
        const now = ctx.currentTime
        const oscMain = ctx.createOscillator()
        const oscHarmonic = ctx.createOscillator()
        const filter = ctx.createBiquadFilter()
        const gain = ctx.createGain()

        oscMain.type = 'triangle'
        oscMain.frequency.setValueAtTime(freqHz, now)

        oscHarmonic.type = 'sine'
        oscHarmonic.frequency.setValueAtTime(freqHz * 2, now)

        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(Math.min(3600, freqHz * 7), now)
        filter.frequency.exponentialRampToValueAtTime(Math.max(420, freqHz * 2), now + durationSec)

        gain.gain.setValueAtTime(0.001, now)
        gain.gain.linearRampToValueAtTime(0.24, now + 0.014)
        gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec)

        const harmGain = ctx.createGain()
        harmGain.gain.setValueAtTime(0.08, now)

        oscMain.connect(filter)
        oscHarmonic.connect(harmGain)
        harmGain.connect(filter)
        filter.connect(gain)
        gain.connect(ctx.destination)

        oscMain.start(now)
        oscHarmonic.start(now)
        oscMain.stop(now + durationSec + 0.03)
        oscHarmonic.stop(now + durationSec + 0.03)
        setAudioNote(null)
      } catch {
        setAudioNote('پخش صوتی در این محیط محدود است؛ فواصل هر نت به‌صورت عددی نمایش داده شده‌اند.')
      }
    },
    [ensureAudioContext],
  )

  const handleNoteClick = (note: DastgahNote, idx: number) => {
    clearTimers()
    setActiveNoteIdx(idx)
    playTone(note.freqHz, 0.85)
    const t = window.setTimeout(() => setActiveNoteIdx((cur) => (cur === idx ? null : cur)), 600)
    timersRef.current.push(t)
  }

  const handlePlayScaleAndPhrase = () => {
    clearTimers()
    setIsPlayingPhrase(true)
    const seq = dastgah.melodyIndices
    seq.forEach((noteIdx, step) => {
      const note = dastgah.notes[noteIdx]
      if (!note) return
      const t = window.setTimeout(() => {
        setActiveNoteIdx(noteIdx)
        playTone(note.freqHz, 0.52)
      }, step * 310)
      timersRef.current.push(t)
    })
    const done = window.setTimeout(() => {
      setActiveNoteIdx(null)
      setIsPlayingPhrase(false)
    }, seq.length * 310 + 350)
    timersRef.current.push(done)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass rounded-3xl p-6 sm:p-10">
        <p className="text-xs font-bold text-turquoise-soft">فرهنگ و هنر · آزمایشگاه شنیداری موسیقی</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">
          موزهٔ شنیداری موسیقی و سازهای ایران
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          از سی لحن باربد در دربار ساسانی و رساله‌های ریاضی فارابی، صفی‌الدین ارموی و عبدالقادر مراغی تا ردیف هفت دستگاه و پنج آواز میرزا عبدالله؛ در این صفحه می‌توانید فواصل اصیل ربع‌پرده‌ای (کُرن و سُری) هر دستگاه را زنده بشنوید و ۹ ساز ماندگار ایرانی را بشناسید.
        </p>
      </header>

      {/* Interactive 7 Dastgah Modal Explorer */}
      <section aria-label="آزمایشگاه شنیداری هفت دستگاه" className="glass mt-6 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold text-turquoise-soft">آزمایشگاه شنیداری هفت دستگاه</p>
            <h2 className="mt-1 text-2xl font-black text-gold-bright">
              دستگاه {dastgah.name} <span className="text-base font-medium text-ivory/65">({dastgah.latinName})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={handlePlayScaleAndPhrase}
            className="min-h-11 rounded-2xl border border-gold bg-gold px-5 py-2.5 text-sm font-black text-night transition-opacity hover:opacity-90"
          >
            {isPlayingPhrase ? 'در حال پخش گام و ملودی…' : 'پخش گام و ملودی کوتاه'}
          </button>
        </div>

        {/* Dastgah Tabs */}
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="هفت دستگاه موسیقی ایران">
          {DASTGAHS.map((d) => {
            const active = d.id === dastgah.id
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  clearTimers()
                  setActiveNoteIdx(null)
                  setSelectedDastgahId(d.id)
                }}
                className={`min-h-11 rounded-2xl border px-4 py-2 text-sm font-bold transition-colors ${
                  active
                    ? 'border-gold bg-gold text-night'
                    : 'border-gold/25 bg-night/50 text-ivory/85 hover:border-gold/55 hover:text-gold-bright'
                }`}
              >
                {d.name}
              </button>
            )
          })}
        </div>

        {/* Mood & Character */}
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-gold/20 bg-night/45 p-4 md:col-span-2">
            <p className="text-xs font-bold text-turquoise-soft">حال‌وهوا: {dastgah.mood}</p>
            <p className="mt-2 text-sm leading-7 text-ivory/85">{dastgah.character}</p>
            {dastgah.relatedAvazes.length > 0 && (
              <p className="mt-2 text-xs text-gold-bright">
                آوازهای وابسته: {dastgah.relatedAvazes.join('، ')}
              </p>
            )}
            <p className="mt-2 text-xs text-ivory/60">منبع: {dastgah.source}</p>
          </div>

          <div className="rounded-2xl border border-gold/20 bg-night/45 p-4">
            <h3 className="text-sm font-black text-gold-bright">گوشه‌های شاخص {dastgah.name}</h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-6 text-ivory/85">
              {dastgah.keyGushes.map((g) => (
                <li key={g.name}>
                  <strong className="text-turquoise-soft">{g.name}:</strong> {g.role}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Scale / Microtonal Notes */}
        <div className="mt-5">
          <p className="text-xs font-bold text-ivory/75">
            روی هر پرده کلیک کنید تا صدای دقیق آن (با احتساب کُرن و فواصل ایرانی) نواخته شود:
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
            {dastgah.notes.map((n, idx) => {
              const isActive = activeNoteIdx === idx
              const isMicro = n.accidental === 'koron' || n.accidental === 'sori'
              return (
                <button
                  key={`${dastgah.id}-${n.degree}`}
                  type="button"
                  onClick={() => handleNoteClick(n, idx)}
                  aria-label={`پخش نت ${n.label} (${faNum(n.centsFromRoot)} سنت)`}
                  className={`flex min-h-24 flex-col items-center justify-between rounded-2xl border p-3 text-center transition-all ${
                    isActive
                      ? 'scale-[1.03] border-gold bg-gold/25 text-gold-bright shadow-lg'
                      : isMicro
                        ? 'border-turquoise-soft/50 bg-turquoise-soft/10 text-ivory hover:border-turquoise-soft'
                        : 'border-gold/25 bg-night/55 text-ivory hover:border-gold/60'
                  }`}
                >
                  <span className="text-[11px] font-bold text-ivory/60">درجهٔ {faNum(n.degree)}</span>
                  <span className="text-sm font-black text-gold-bright">{n.label}</span>
                  <span className="text-[11px] text-turquoise-soft">
                    {faNum(n.centsFromRoot)} سنت · {faNum(Math.round(n.freqHz))} هرتز
                  </span>
                </button>
              )
            })}
          </div>
          {audioNote && <p className="mt-3 text-xs text-ivory/70">{audioNote}</p>}
        </div>

        {/* Five Avazes strip */}
        <div className="mt-6 rounded-2xl border border-gold/15 bg-night/40 p-4">
          <h3 className="text-sm font-black text-gold-bright">پنج آواز مستقل در ردیف</h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {FIVE_AVAZES.map((a) => (
              <div key={a.name} className="rounded-xl border border-gold/15 bg-night/50 p-3">
                <p className="text-sm font-black text-ivory">{a.name}</p>
                <p className="text-[11px] font-bold text-turquoise-soft">از متعلقات {a.parentDastgah}</p>
                <p className="mt-1 text-xs leading-5 text-ivory/75">{a.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Traditional Instruments Gallery */}
      <section aria-label="گالری سازهای اصیل ایرانی" className="mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold text-turquoise-soft">۹ ساز مستند و تاریخی</p>
            <h2 className="mt-1 text-2xl font-black text-gold-bright">گالری سازهای اصیل ایرانی</h2>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="فیلتر خانوادهٔ سازها">
            {(['همه', ...INSTRUMENT_FAMILIES] as const).map((fam) => {
              const active = familyFilter === fam
              return (
                <button
                  key={fam}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFamilyFilter(fam)}
                  className={`min-h-10 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'border-gold bg-gold text-night'
                      : 'border-gold/25 bg-night/50 text-ivory/80 hover:border-gold/55'
                  }`}
                >
                  {fam}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredInstruments.map((inst) => (
            <article key={inst.id} className="glass flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-black text-gold-bright">{inst.name}</h3>
                  <span className="rounded-full border border-turquoise-soft/35 bg-turquoise-soft/10 px-2.5 py-0.5 text-[11px] font-bold text-turquoise-soft">
                    {inst.family}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ivory/60">{inst.englishName} · {inst.originEra}</p>
                <p className="mt-3 text-xs leading-6 text-ivory/85">
                  <strong className="text-gold-bright">ساختار:</strong> {inst.construction}
                </p>
                <p className="mt-2 text-xs leading-6 text-ivory/80">{inst.historicalNote}</p>
              </div>
              <p className="mt-3 border-t border-gold/15 pt-2 text-[11px] text-ivory/60">منبع: {inst.source}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Historical Timeline: Barbad to Mirza Abdollah */}
      <section aria-label="سیر تاریخی تئوری موسیقی ایران" className="mt-8">
        <p className="text-xs font-bold text-turquoise-soft">از دربار ساسانی تا ردیف قاجار</p>
        <h2 className="mt-1 text-2xl font-black text-gold-bright">سیر تاریخی موسیقی و استادان بزرگ ایران</h2>
        <ol className="mt-4 space-y-3">
          {MUSIC_TIMELINE.map((m, idx) => (
            <li key={m.id} className="glass rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-turquoise-soft">
                  {faNum(idx + 1)}. {m.period}
                </span>
                <span className="rounded-full border border-gold/25 bg-night/50 px-3 py-0.5 text-xs font-bold text-gold-bright">
                  {m.treatiseOrSystem}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-black text-ivory">{m.title}</h3>
              <p className="mt-1 text-xs font-bold text-ivory/70">چهره‌ها: {m.figures}</p>
              <p className="mt-2 text-sm leading-7 text-ivory/85">{m.summary}</p>
              <p className="mt-2 text-xs text-ivory/60">منبع: {m.source}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Evidence vs Pedagogical Reading */}
      <section aria-label="مرز شواهد تاریخی و یادداشت آموزشی" className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-gold-bright">شواهد تاریخی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {MUSIC_EVIDENCE_NOTES.historicalEvidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="text-base font-black text-turquoise-soft">تحلیل و یادداشت آموزشی</h2>
          <ul className="mt-3 list-disc space-y-2 pr-5 text-xs leading-6 text-ivory/85">
            {MUSIC_EVIDENCE_NOTES.pedagogicalReading.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
