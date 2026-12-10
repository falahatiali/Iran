import { useEffect, useState } from 'react'
import type { City } from '../../data/cities/types'
import { POSTER_SIZES, type PosterSize } from '../../lib/city/poster'
import { clientPosterBlob } from './posterClient'

/** the poster of a generated city on its share landing: drawn in the browser (no prebuilt file exists for every city) */
export function GeneratedPoster({ city, size }: { city: City; size: PosterSize }) {
  const spec = POSTER_SIZES[size]
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    let u: string | null = null
    let live = true
    clientPosterBlob(city, size, new Date().getFullYear()).then((b) => { if (live) { u = URL.createObjectURL(b); setUrl(u) } }, () => undefined)
    return () => { live = false; if (u) URL.revokeObjectURL(u) }
  }, [city, size])
  return url
    ? <img src={url} width={spec.w} height={spec.h} alt={`کارت زادگاه من: ${city.name}`} data-generated-poster="ready" />
    : <div className="dig-poster-wait" style={{ aspectRatio: `${spec.w} / ${spec.h}` }} aria-hidden="true" />
}
