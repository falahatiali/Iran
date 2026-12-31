/* «ایرانِ بی‌پایان» on the screen: the rules are in lib/mapgame/endless.ts, this draws them on the map and keeps
 * the time. A run is practice for the public table: it is reported without a score. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { provinces } from '../../../data/provinces'
import { PROVINCE_SHAPES } from '../../../data/provinces/map'
import { FAKE_PLACES } from '../../../data/mapgame/fakes'
import { fa } from '../../../lib/format'
import { logStep } from '../../../lib/featureSteps'
import { startGamePlay, type GamePlayHandle } from '../../../lib/games/track'
import { BOSS_MS, BOSS_SIZE, FLOOD_MS, LIVES, advance, answer, lockedNow, newRun, stageOf, tick, type Cause, type News, type Pools, type Run } from '../../../lib/mapgame/endless'
import { found, mineStore } from '../../../lib/mapgame/mine'
import { askable, type Place } from '../../../lib/mapgame/places'
import { playTone } from '../../../lib/mapgame/sound'
import { isStreak, judgeMiss, tease, type TeaseKind } from '../../../lib/mapgame/tease'
import { SITE_URL } from '../../../lib/seo'
import { IranMap, type Borders, type Fx, type Mark, type Pt, type Veil } from './IranMap'

const BEST_KEY = 'ih_mapgame_endless_best'
const TICK_MS = 250
const NO_PLACES: Place[] = []
const provinceName = (slug: string) => provinces.find((p) => p.slug === slug)?.name ?? slug

const NEWS: Record<News, [string, string]> = {
  invisible: ['ایرانِ نامرئی', 'مرز استان‌ها پاک شد. فقط دورِ ایران مانده است.'],
  flood: ['سیل بزرگ', 'آب از خلیج فارس بالا می‌آید. هر پاسخ درست آن را عقب می‌راند. جایی که زیر آب رفته را باید زود پیدا کنی.'],
  sand: ['طوفان شن', 'ابری از شن روی نقشه می‌گردد. صبر کن تا کنار برود، یا ندیده بزن.'],
  scorch: ['زمین سوخته', 'هر استانی را که اشتباه بزنی، چند پرسش می‌سوزد و قفل می‌شود.'],
  deep: ['نامرئیِ کامل', 'دورِ ایران هم پاک شد. فقط چند شهر برای نشانه مانده است.'],
  boss: ['غول آخر', 'پنج شهر نزدیک هم، بیست ثانیه، بدون اشتباه. اگر ببری یک جان برمی‌گردد.'],
}
const CAUSE: Record<Cause, string> = {
  invisible: 'قانونی که کار را تمام کرد: «ایرانِ نامرئی»',
  flood: 'قانونی که کار را تمام کرد: «سیل بزرگ»',
  sand: 'قانونی که کار را تمام کرد: «طوفان شن»',
  scorch: 'قانونی که کار را تمام کرد: «زمین سوخته»',
  fake: 'آخرین جان را یک نام ساختگی گرفت: «مگه داریم؟»',
  plain: 'هنوز هیچ قانونی روشن نشده بود. نقشهٔ ساده هم شوخی ندارد!',
}

function readBest(): number {
  try { const n = Number(localStorage.getItem(BEST_KEY)); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0 } catch { return 0 }
}

interface Props {
  big: readonly Place[]
  counties: readonly Place[]
  towns: readonly Place[]
  borders: Borders
  loadBorders: (province: string) => void
  /** where the page wants the map drawn (beside the question on a wide screen) */
  slot: HTMLElement | null
}

export default function EndlessGame({ big, counties, towns, borders, loadBorders, slot }: Props) {
  const pools = useMemo<Pools>(() => {
    const keep = (list: readonly Place[]) => { const ok = new Set(askable(list)); return list.filter((p) => ok.has(p.id)) }
    const slugs = provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s])
    return { provinces: slugs, at: Object.fromEntries(slugs.map((s) => [s, PROVINCE_SHAPES[s].at])), cities: big, counties: keep(counties), towns: keep(towns), fakes: FAKE_PLACES }
  }, [big, counties, towns])
  const ready = big.length > 0 && counties.length > 0 && towns.length > 0

  const [run, setRun] = useState<Run | null>(null)
  const live = useRef<Run | null>(null)
  const [marks, setMarks] = useState<Record<string, Mark>>({})
  const [say, setSay] = useState('')
  const [hint, setHint] = useState('')
  const [quip, setQuip] = useState('')
  const [fx, setFx] = useState<Fx>()
  const [shake, setShake] = useState(0)
  const [banner, setBanner] = useState<{ key: number; news: News }>()
  const [best, setBest] = useState(0)
  const [record, setRecord] = useState(false)
  const [copied, setCopied] = useState(false)
  const turn = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const bannerTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const play = useRef<GamePlayHandle | null>(null)

  useEffect(() => { setBest(readBest()) }, [])
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(bannerTimer.current) }, [])
  const commit = (next: Run) => { live.current = next; setRun(next) }
  const line = (kind: TeaseKind, facts: Parameters<typeof tease>[1]) => setQuip(tease(kind, facts, turn.current++))

  const q = run?.q ?? null
  const list = q?.type === 'county' ? counties : q?.type === 'town' ? towns : big
  const focus = q && (q.type === 'county' || q.type === 'town') ? list.find((p) => p.id === q.slug)?.province : undefined
  useEffect(() => { if (focus) loadBorders(focus) }, [focus, loadBorders])
  const locked = useMemo(() => (run ? lockedNow(run) : []), [run])
  const dots = useMemo(() => {
    if (!q || q.type === 'province') return NO_PLACES
    // a boss asks for the towns that are county centres, by their own names
    if (q.boss) return counties.filter((p) => p.province === focus).map((p) => ({ ...p, name: p.centre ?? p.name }))
    return focus ? list.filter((p) => p.province === focus) : list.filter((p) => !locked.includes(p.province))
  }, [q, focus, list, counties, locked])
  const nameOf = (id: string) => (q?.type === 'province' ? provinceName(id) : dots.find((p) => p.id === id)?.name ?? id.split(':').pop()!)
  const spot = (id: string): Pt | undefined => {
    if (q?.type === 'province') { const s = PROVINCE_SHAPES[id]; return s && { x: s.at[0], y: s.at[1] } }
    return dots.find((p) => p.id === id)
  }

  /** a name by the lists alone, for the clock, which does not see the screen */
  const labelOf = (type: string, id: string) => (type === 'province' ? provinceName(id) : [...big, ...counties, ...towns].find((p) => p.id === id)?.name ?? id.split(':').pop()!)

  /** the next question after a pause; the end of the run when no life is left */
  const goOn = (ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const was = live.current
      if (!was) return
      const next = advance(was, pools)
      setMarks({}); setSay(''); setHint(''); setFx(undefined)
      if (next.over) {
        const top = readBest()
        if (next.right > top) { try { localStorage.setItem(BEST_KEY, String(next.right)) } catch { /* private mode */ } }
        setRecord(next.right > top && next.right > 0); setBest(Math.max(top, next.right))
        play.current?.finish({ outcome: 'completed', movesCount: next.asked, meta: { kind: 'endless', right: next.right, cause: next.cause } })
        play.current = null
        logStep('mapgame', 'endless-end', { n: next.right, cause: next.cause })
      } else {
        setQuip('')
        if (next.news.length) {
          const news = next.news[next.news.length - 1]
          setBanner({ key: next.asked, news })
          clearTimeout(bannerTimer.current)
          bannerTimer.current = setTimeout(() => setBanner(undefined), 3600)
          playTone('news')
          for (const n of next.news) logStep('mapgame', n === 'boss' ? 'endless-boss' : 'endless-rule', n === 'boss' ? { at: next.asked } : { rule: n })
        }
      }
      commit(next)
    }, ms)
  }

  const start = () => {
    clearTimeout(timer.current)
    setMarks({}); setSay(''); setHint(''); setQuip(''); setFx(undefined); setBanner(undefined); setRecord(false); setCopied(false)
    play.current = startGamePlay({ gameId: 'mapgame', mode: 'solo', meta: { kind: 'endless' } })
    logStep('mapgame', 'endless-start')
    commit(advance(newRun(), pools))
  }

  const tap = (id: string | undefined, at?: Pt) => {
    const was = live.current
    if (!was?.q || was.result || was.over) return
    const asked = was.q
    const tapped = id === undefined ? undefined : at ?? spot(id)
    const province = id === undefined ? undefined : asked.type === 'province' ? id : dots.find((p) => p.id === id)?.province
    const next = answer(was, { id, province })
    commit(next)
    const name = asked.fake ?? nameOf(asked.slug)
    if (was.boss && !next.result) {
      // one of the five is found: on to the next name
      setMarks((m) => ({ ...m, [id!]: 'right' }))
      if (tapped) setFx({ ...tapped, key: Date.now(), kind: 'right' })
      playTone('right', BOSS_SIZE - next.boss!.length)
      return
    }
    if (next.result === 'boss-won') {
      setMarks((m) => ({ ...m, [id!]: 'right' }))
      if (tapped) setFx({ ...tapped, key: Date.now(), kind: 'right' })
      playTone('win')
      setSay(was.lives < LIVES ? 'غول را بردی! یک جان برگشت.' : 'غول را بردی! جان‌هایت کامل است.')
      logStep('mapgame', 'endless-boss-won')
      goOn(1800); return
    }
    if (next.result === 'boss-lost') {
      setMarks((m) => ({ ...m, ...(id ? { [id]: 'wrong' as const } : {}), [was.boss![0]]: 'right' }))
      if (tapped) setFx({ ...tapped, key: Date.now(), kind: 'wrong' })
      setShake((n) => n + 1); playTone('wrong')
      setSay('غول این بار برد. جان‌هایت سر جایش است.')
      goOn(2000); return
    }
    if (next.result === 'right') {
      setMarks(id ? { [id]: 'right' } : {})
      if (tapped) setFx({ ...tapped, key: Date.now(), kind: 'right' })
      playTone('right', next.streak)
      setSay('درست بود!'); setHint('')
      // «ایرانِ من»: here every right answer is a first tap
      if (!asked.fake && (asked.type === 'province' || asked.type === 'county')) mineStore.write(found(mineStore.read(), asked))
      if (asked.fake) line('fakeCaught', { name })
      else if (isStreak(next.streak)) line('streak', { n: next.streak })
      else setQuip('')
      goOn(900); return
    }
    // a wrong answer costs a life and shows the right place
    if (tapped) setFx({ ...tapped, key: Date.now(), kind: 'wrong' })
    setShake((n) => n + 1); playTone('wrong')
    if (asked.fake) {
      setMarks(id ? { [id]: 'wrong' } : {})
      setHint(''); line('fakeFooled', { name })
      setSay(`«${name}» ساختگی بود. یک جان رفت.`)
    } else if (id === undefined) {
      setMarks({ [asked.slug]: 'right' })
      setHint(''); line('realDenied', { name })
      setSay(`«${name}» واقعی بود. یک جان رفت.`)
    } else {
      const goal = spot(asked.slug)
      const miss = tapped && goal ? judgeMiss(tapped, { ...goal, d: asked.type === 'province' ? PROVINCE_SHAPES[asked.slug].d : undefined }) : null
      setMarks({ [id]: 'wrong', [asked.slug]: 'right' })
      setHint(miss?.hint ?? '')
      if (miss?.kind) line(miss.kind, { name, km: miss.km, dir: miss.dir }); else setQuip('')
      setSay(`آن‌جا «${nameOf(id)}» بود. یک جان رفت.`)
    }
    goOn(1900)
  }

  // the water and the clocks move only while a question is open
  // and they wait while a banner is being read, so a new rule or the boss never eats the reader's time
  const ticking = !!run && !banner && !run.over && !run.result && (!!run.boss || run.rules.includes('flood'))
  useEffect(() => {
    if (!ticking) return
    const id = setInterval(() => {
      const was = live.current
      if (!was || was.result || was.over) return
      const next = tick(was, TICK_MS, pools)
      commit(next)
      if (!next.result) return
      setShake((n) => n + 1); playTone('wrong')
      if (next.result === 'timeout') {
        setMarks({ [was.q!.slug]: 'right' })
        setSay(`آب بالا آمد و «${labelOf(was.q!.type, was.q!.slug)}» زیر آب ماند. یک جان رفت.`)
      } else {
        setMarks((m) => ({ ...m, [was.boss![0]]: 'right' }))
        setSay('وقت تمام شد. غول این بار برد، ولی جان‌هایت سر جایش است.')
      }
      goOn(2000)
    }, TICK_MS)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticking, pools, big, counties, towns])

  const veil = useMemo<Veil | undefined>(() => run ? ({
    invisible: run.rules.includes('invisible') ? (run.deep ? 2 : 1) : 0,
    refs: big.slice(0, 6),
    sand: run.rules.includes('sand') ? run.asked : null,
    flood: run.flood,
    scorched: locked,
  }) : undefined, [run, big, locked])

  const text = run ? `در «ایرانِ بی‌پایان» ${fa(run.right)} پرسش دوام آوردم. تو چند تا دوام می‌آوری؟` : ''
  const link = `${SITE_URL}/mapgame?m=endless`
  const share = async () => {
    try {
      if (typeof navigator.share === 'function') { await navigator.share({ title: 'ایرانِ بی‌پایان', text, url: link }); logStep('mapgame', 'endless-share', { how: 'sheet' }); return }
      await navigator.clipboard.writeText(`${text}\n${link}`)
      setCopied(true); logStep('mapgame', 'endless-share', { how: 'copy' })
    } catch { /* dismissed or denied */ }
  }
  const saveCard = async () => {
    if (!run) return
    try {
      const { saveEndlessCard } = await import('./endlessCard')
      await saveEndlessCard({ right: run.right, best, cause: CAUSE[run.cause], rules: run.rules.map((r) => NEWS[r][0]) })
      logStep('mapgame', 'endless-share', { how: 'card' })
    } catch { /* no canvas */ }
  }

  if (!run) {
    return (
      <div className="mg-bar">
        <p className="mg-intro">سه جان داری و پرسش‌ها تمام نمی‌شوند. اول استان‌ها، بعد شهرهای بزرگ، بعد شهرستان‌ها و شهرهای کوچک. هر پنج پاسخ درست، یک قانون تازه به بازی می‌آید. هر اشتباه یک جان می‌برد.</p>
        {best > 0 && <p className="mg-count">بهترین رکورد تو: {fa(best)}</p>}
        <button type="button" className="mg-again" disabled={!ready} onClick={start}>شروع کن</button>
        {slot && createPortal(<IranMap places={NO_PLACES} mode="explore" marks={marks} borders={borders} areas={false} resetKey={0} onProvince={() => {}} onPlace={() => {}} onCrowded={() => {}} onView={() => {}} />, slot)}
      </div>
    )
  }

  const kindWord = q?.type === 'province' ? 'استان' : q?.type === 'county' && !q.boss ? 'شهرستان' : 'شهر'
  const shownName = q ? q.fake ?? nameOf(q.slug) : ''
  return (
    <>
      <div className="mg-bar">
        {run.over ? (
          <div className="mg-end" role="status">
            <h2>پایان این سفر</h2>
            <p><span className="mg-big" data-testid="mg-survived">{fa(run.right)}</span> پرسش دوام آوردی.</p>
            <p>{CAUSE[run.cause]}</p>
            <p>{record ? 'رکورد تازه! ' : ''}بهترین رکورد تو: {fa(best)}</p>
            <button type="button" className="mg-again" onClick={start}>دوباره</button>
            <div className="mg-share">
              <button type="button" className="pl-btn" onClick={() => void share()}>{copied ? 'رونوشت شد ✓' : 'فرستادن نتیجه'}</button>
              <button type="button" className="pl-btn" onClick={() => void saveCard()}>ذخیرهٔ کارت نتیجه</button>
            </div>
          </div>
        ) : (
          <>
            <p className="mg-hud">
              <span className="mg-lives" role="img" aria-label={`${fa(run.lives)} جان`}>{Array.from({ length: LIVES }, (_, i) => (i < run.lives ? '♥' : <i key={i}>♥</i>))}</span>
              <span className="mg-count">پرسش {fa(run.asked)} · درست {fa(run.right)}</span>
            </p>
            <p className="pl-target" role="status" aria-live="polite">
              {q?.boss && <>غول آخر ({fa(BOSS_SIZE - (run.boss?.length ?? 0) + (run.result === 'boss-won' ? 0 : 1))} از {fa(BOSS_SIZE)}): </>}
              {q ? <>{kindWord} «<b>{shownName}</b>»{focus && <> در استان {provinceName(focus)}</>} کجاست؟</> : '…'}
            </p>
            {stageOf(run.right) >= 1 && !q?.boss && <button type="button" className="pl-btn mg-none" onClick={() => tap(undefined)}>همچین جایی نداریم!</button>}
            {run.rules.length > 0 && <ul className="mg-rules" aria-label="قانون‌های روشن">{run.rules.map((r) => <li key={r}>{NEWS[r === 'invisible' && run.deep ? 'deep' : r][0]}</li>)}</ul>}
          </>
        )}
        <p className="mg-say" aria-live="polite">{say}</p>
        {!run.over && <p className="mg-hint" data-testid="mg-hint">{hint}</p>}
        {quip && !run.over && <p className="mg-tease" data-testid="mg-tease"><small>نقشهٔ بی‌رحم</small>{quip}</p>}
      </div>
      {slot && createPortal(
      <IranMap places={dots} mode={q?.type === 'province' ? 'province' : 'quiz'} marks={marks} focus={focus} borders={borders} areas={q?.type === 'county' && !q.boss} resetKey={run.asked}
        fx={fx} shake={shake} veil={run.over ? undefined : veil}
        onProvince={(slug, at) => tap(slug, at)} onPlace={(id, at) => tap(id, at)} onView={() => {}}
        onCrowded={() => setSay('چند جا نزدیک هم‌اند. حالا دوباره بزن.')}>
        {banner && !run.over && <p key={banner.key} className="mg-banner" role="status"><b>{NEWS[banner.news][0]}</b><span>{NEWS[banner.news][1]}</span></p>}
        {run.clock != null && !run.over && <div className="mg-clock" data-boss={run.boss ? '' : undefined} data-testid="mg-clock"><i style={{ inlineSize: `${Math.max(0, Math.min(100, (run.clock / (run.boss ? BOSS_MS : FLOOD_MS)) * 100)).toFixed(1)}%` }} /></div>}
      </IranMap>, slot)}
    </>
  )
}
