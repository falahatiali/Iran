import type { City } from '../../data/cities/types'
import { cityPath } from '../../data/cities'
import { POSTER_SIZES, posterImage, type PosterSize } from '../../lib/city/poster'
import { PosterShare } from './PosterShare'
import { GeneratedPoster } from './GeneratedPoster'
import './city.css'

/** /city/$slug/poster/$size: what a shared poster link opens. The poster, and the way into the dig and to one's own card. */
export function PosterLanding({ city, size }: { city: City; size: PosterSize }) {
  const spec = POSTER_SIZES[size]
  return (
    <article className="dig dig-landing" data-testid="poster-landing">
      <p className="dig-kicker">زادگاه من · کارت</p>
      <h1 className="dig-title">{city.name}</h1>
      <figure className="dig-landing-fig" data-size={size}>
        {city.origin === 'generated'
          ? <GeneratedPoster city={city} size={size} />
          : <img src={posterImage(city.slug, size)} width={spec.w} height={spec.h} alt={`کارت زادگاه من: ${city.name}`} />}
      </figure>
      <p className="dig-p">کسی این کارت را برایت فرستاده است. هر خط آن از یک یافتهٔ منبع‌دار در کاوش {city.name} می‌آید.</p>
      <a className="dig-btn is-primary" href={cityPath(city.slug)}>کاوش {city.name} را ببین</a>
      <PosterShare city={city} initial={size} />
    </article>
  )
}
