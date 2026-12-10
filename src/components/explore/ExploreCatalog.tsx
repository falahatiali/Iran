/* The grouped list of every door of the site (data in ./catalog). Plain links, no script needed to use it. */
import { EXPLORE_GROUPS } from './catalog'
import './explore.css'

export function ExploreCatalog() {
  return (
    <nav aria-label="همهٔ بخش‌های سایت" className="ex-catalog mx-auto max-w-7xl px-4 pt-10" data-testid="explore-catalog">
      {EXPLORE_GROUPS.map((g) => (
        <section key={g.id} aria-labelledby={`ex-${g.id}`} className="ex-group">
          <h2 id={`ex-${g.id}`} className="ex-title">{g.title}</h2>
          <p className="ex-blurb">{g.blurb}</p>
          <ul className="ex-links">
            {g.links.map((l) => (
              <li key={l.href}><a href={l.href}><span>{l.label}</span>{l.hint && <small>{l.hint}</small>}</a></li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  )
}
