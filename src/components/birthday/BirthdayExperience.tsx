/* «تولد تو در تاریخ ایران», the whole experience: the picker, the reveal, the share bar, and the lookup log.
 * The same component runs on the site (/birthday) and inside the Telegram Mini App (/tg/birthday); the host says
 * which, and brings Telegram's haptics, main button and share sheet when there is one. */
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { toJalali } from '../../data/festivals/calendar'
import { birthdayPath } from '../../lib/birthday/share'
import type { BirthdayInput } from '../../lib/birthday/date'
import { clientFacts, rememberLanding } from '../../lib/birthday/clientFacts'
import type { BirthdayDay } from '../../lib/birthday/types'
import { track } from '../../lib/engagement'
import { getBirthdayDay, markBirthdayShared, recordBirthdayLookup } from '../../server/birthdayApi'
import { mutate } from '../comments/call'
import { useTehranDay } from '../daily/useTehranDay'
import { BirthdayForm } from './BirthdayForm'
import { BirthdayResult } from './BirthdayResult'
import { BirthdayStory } from './BirthdayStory'
import { BirthdayAiEvents } from './BirthdayAiEvents'
import { MomentCard } from './MomentCard'
import { ShareBar, type ShareMethod } from './ShareBar'
import { BirthdayRetention } from '../retention/BirthdayRetention'
import './birthday.css'

export interface BirthdayHost {
  source: 'web' | 'telegram_miniapp'
  /** the page the form is on, for the log */
  path: string
  /** Telegram's signed launch data (the server checks it before keeping the Telegram id) */
  initData?: string
  feel?: (f: 'pick' | 'reveal' | 'error') => void
  telegramShare?: (url: string, text: string) => boolean
  /** Telegram: the main button submits, so the form hides its own */
  mainAction?: (text: string | null, onClick: () => void) => ReactNode
}

const WEB: BirthdayHost = { source: 'web', path: '/birthday' }

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export function BirthdayExperience({ initial = null, host = WEB, intro }: { initial?: BirthdayDay | null; host?: BirthdayHost; intro?: ReactNode }) {
  const tehran = useTehranDay()
  const today = tehran ? toJalali(tehran.today) : null
  const [day, setDay] = useState<BirthdayDay | null>(initial)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const [draft, setDraft] = useState<BirthdayInput | null>(null)
  const [round, setRound] = useState(0)
  const [asked, setAsked] = useState<BirthdayInput | null>(initial ? { calendar: 'jalali', m: initial.birthday.jalali.m, d: initial.birthday.jalali.d } : null)
  const lookupId = useRef<number | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  useEffect(() => { rememberLanding() }, [])

  async function submit(input: BirthdayInput) {
    setBusy(true); setFailed(false)
    try {
      const d = await getBirthdayDay({ data: { birthday: input } })
      if (!d) { setFailed(true); host.feel?.('error'); return }
      setDay(d); setAsked(input); setRound((n) => n + 1)
      host.feel?.('reveal')
      track('birthday_lookup', { day: d.birthday.key, calendar: input.calendar, with_year: input.y != null, source: host.source })
      lookupId.current = null
      void mutate(recordBirthdayLookup, { birthday: input, client: clientFacts(host.path), source: host.source, initData: host.initData })
        .then((r) => { if (r.ok && 'id' in r) lookupId.current = r.id })
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' }))
    } catch {
      setFailed(true); host.feel?.('error')
    } finally { setBusy(false) }
  }

  function shared(method: ShareMethod) {
    const id = lookupId.current
    if (id) void mutate(markBirthdayShared, { id, method })
  }

  const prefill: Partial<BirthdayInput> | undefined = initial ? { calendar: 'jalali', m: initial.birthday.jalali.m, d: initial.birthday.jalali.d } : undefined

  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      {intro}
      <div className="bd-form-card">
        <BirthdayForm initial={prefill} busy={busy} hideSubmit={!!host.mainAction} onPick={() => host.feel?.('pick')} onChange={setDraft} onSubmit={(v) => void submit(v)} />
        {failed && <p className="bd-error" role="alert">برگ این روز گشوده نشد. دوباره بکوش.</p>}
      </div>
      <div ref={resultRef} className="bd-anchor">
        {day && (
          <BirthdayResult key={`${day.birthday.key}-${round}`} day={day} today={today}
            moment={asked?.time ? <MomentCard birthday={day.birthday} time={asked.time} tz={asked.tz} /> : null}
            ai={asked ? <><BirthdayStory birthday={asked} /><BirthdayAiEvents birthday={asked} /></> : null}
            share={<ShareBar day={day} onShared={shared} telegramShare={host.telegramShare} />} />
        )}
        {day && <BirthdayRetention day={day} />}
        {day && !initial && round > 0 && <p className="bd-permalink">پیوند این روز: <a href={birthdayPath(day.birthday.key)} dir="ltr">{birthdayPath(day.birthday.key)}</a></p>}
      </div>
      {host.mainAction?.(busy ? null : draft ? 'ببین در تاریخ چه گذشته' : null, () => { if (draft) void submit(draft) })}
    </div>
  )
}
