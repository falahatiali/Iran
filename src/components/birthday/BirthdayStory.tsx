/* «روایت هوش مصنوعی»: arrives after the sourced page, in its own clearly marked frame. Every paragraph links back to
 * the sourced facts it was written from. When AI is off this renders nothing; when it fails, one calm line. */
import { useEffect, useState } from 'react'
import type { BirthdayInput } from '../../lib/birthday/date'
import type { BirthdayStory as Story, StoryFact } from '../../lib/birthday/story'
import { getBirthdayStory } from '../../server/birthdayApi'
import { mutate } from '../comments/call'

type State = { s: 'loading' } | { s: 'off' } | { s: 'failed'; busy: boolean } | { s: 'ok'; story: Story; facts: StoryFact[] }

function Refs({ ids, facts }: { ids: string[]; facts: Map<string, StoryFact> }) {
  const list = ids.map((id) => facts.get(id)).filter((f): f is StoryFact => !!f)
  if (!list.length) return null
  return <span className="bd-ai-refs">{list.map((f) => <a key={f.id} href={f.href} className="bd-ai-ref" title={f.label}>{f.label.length > 38 ? `${f.label.slice(0, 36)}…` : f.label}</a>)}</span>
}

/** asks for the narrative again; once pressed the section shows its loading skeleton, so a second press cannot race */
function RetryButton({ onRetry }: { onRetry: () => void }) {
  const [pressed, setPressed] = useState(false)
  return (
    <button type="button" className="bd-ai-retry" disabled={pressed} aria-busy={pressed} onClick={() => { setPressed(true); onRetry() }}>
      <span aria-hidden="true">↻</span> {pressed ? 'در حال تلاش…' : 'دوباره امتحان کن'}
    </button>
  )
}

export function BirthdayStory({ birthday }: { birthday: BirthdayInput }) {
  const [state, setState] = useState<State>({ s: 'loading' })
  // bumped by «دوباره امتحان کن»: a failure is never cached on the server, so asking again really reaches the provider
  const [attempt, setAttempt] = useState(0)
  const key = JSON.stringify([birthday.calendar, birthday.m, birthday.d, birthday.y ?? null])
  useEffect(() => {
    let live = true
    setState({ s: 'loading' })
    const input = { calendar: birthday.calendar, m: birthday.m, d: birthday.d, y: birthday.y ?? null }
    mutate(getBirthdayStory, { birthday: input }).then((r) => {
      if (!live) return
      if (r.ok && 'story' in r) setState({ s: 'ok', story: r.story, facts: r.facts })
      else if (!r.ok && 'reason' in r && r.reason === 'disabled') setState({ s: 'off' })
      else setState({ s: 'failed', busy: !r.ok && 'reason' in r && r.reason === 'busy' })
    }).catch(() => { if (live) setState({ s: 'failed', busy: false }) })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt])

  if (state.s === 'off') return null
  return (
    <section className="bd-ai" aria-label="روایت هوش مصنوعی" aria-busy={state.s === 'loading'}>
      <header className="bd-ai-head">
        <span className="bd-ai-badge"><span aria-hidden="true">✧</span> روایت هوش مصنوعی</span>
        <p className="bd-ai-note">نوشتهٔ هوش مصنوعی، فقط از روی واقعیت‌های منبع‌دار همین صفحه؛ ممکن است لغزش داشته باشد. منبع هر بند زیرش آمده است.</p>
      </header>
      {state.s === 'loading' && (
        <div className="bd-ai-skeleton" aria-label="در حال نوشتن روایت">
          <span /><span /><span /><span className="is-short" />
        </div>
      )}
      {state.s === 'failed' && (
        <div className="bd-ai-calm" role="status">
          <p>{state.busy ? 'روایت‌نویس این لحظه سرش شلوغ است؛ کمی بعد دوباره سر بزن.' : 'سرویس هوش مصنوعی یا شبکه الان در دسترس نیست. همهٔ آنچه بالاتر آمده از منابع است و کامل است؛ روایت را بعداً ببین.'}</p>
          <RetryButton onRetry={() => setAttempt((n) => n + 1)} />
        </div>
      )}
      {state.s === 'ok' && (() => {
        const facts = new Map(state.facts.map((f) => [f.id, f]))
        const st = state.story
        return (
          <div className="bd-ai-body">
            <h3 className="bd-ai-title">{st.title}</h3>
            <p className="bd-ai-text">{st.narrative}</p>
            <Refs ids={st.narrativeRefs} facts={facts} />
            {st.scene && <div className="bd-ai-scene"><p className="bd-kicker">آن روزها، روزی مثل امروز</p><p className="bd-ai-text">{st.scene}</p></div>}
            {st.connections.length > 0 && (
              <div className="bd-ai-block">
                <p className="bd-kicker">رشته‌هایی که این روز را به هم می‌دوزند</p>
                <ul className="bd-ai-list">{st.connections.map((c, i) => <li key={i}><p>{c.text}</p><Refs ids={c.refs} facts={facts} /></li>)}</ul>
              </div>
            )}
            {st.funFacts.length > 0 && (
              <div className="bd-ai-block">
                <p className="bd-kicker">نکته‌های شگفت</p>
                <ul className="bd-ai-facts">{st.funFacts.map((f, i) => <li key={i}><span aria-hidden="true">✦</span><div><p>{f.text}</p><Refs ids={f.refs} facts={facts} /></div></li>)}</ul>
              </div>
            )}
          </div>
        )
      })()}
    </section>
  )
}
