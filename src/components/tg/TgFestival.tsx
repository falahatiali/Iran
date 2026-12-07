import { Link } from '@tanstack/react-router'
import { formatJalali } from '../../data/festivals/calendar'
import { festivals } from '../../data/festivals/repository'
import { fa } from '../../lib/format'
import { FestivalIcon } from '../festivals/FestivalIcon'
import { useFestivalCountdown } from '../festivals/useCountdown'
import { useMiniApp } from './MiniApp'

/** The next Iranian festival, counting down, and the two after it: the same catalog and clock as /festivals. */
export function TgFestival() {
  const c = useFestivalCountdown(festivals.list())
  const { select } = useMiniApp()
  const next = c?.next
  return (
    <section className="tg-fest" aria-labelledby="tg-fest-h" style={{ ['--c' as string]: next?.festival.accent ?? '#d9b45a' }}>
      <div className="tg-fest-glow" aria-hidden="true" />
      <p className="tg-kicker">جشن پیش رو</p>
      {next ? (
        <>
          <Link to="/festivals/$slug" params={{ slug: next.festival.slug }} className="tg-fest-main" onClick={select}>
            <FestivalIcon name={next.festival.icon} className="tg-fest-icon" />
            <span>
              <span id="tg-fest-h" className="tg-fest-name">{next.festival.name}</span>
              <span className="tg-fest-date">{formatJalali(next.start, true)}</span>
            </span>
          </Link>
          <p className="tg-fest-tag">{next.festival.tagline}</p>
          {c.live
            ? <p className="tg-fest-live">امروز جشن است!</p>
            : (
              <dl className="tg-count" aria-label="زمان مانده">
                {c.parts.map(([label, n]) => (
                  <div key={label}><dt>{label}</dt><dd>{fa(n)}</dd></div>
                ))}
              </dl>
            )}
          <ol className="tg-fest-after" aria-label="پس از آن">
            {c.list.slice(1, 3).map((o) => (
              <li key={o.festival.slug}>
                <Link to="/festivals/$slug" params={{ slug: o.festival.slug }} style={{ ['--c' as string]: o.festival.accent }} onClick={select}>
                  <FestivalIcon name={o.festival.icon} className="tg-fest-mini" />
                  <span className="tg-fest-after-name">{o.festival.name}</span>
                  <span className="tg-fest-after-days">{o.days === 0 ? 'امروز' : `${fa(o.days)} روز دیگر`}</span>
                </Link>
              </li>
            ))}
          </ol>
        </>
      ) : (
        <div className="tg-fest-skel" aria-hidden="true" />
      )}
    </section>
  )
}
