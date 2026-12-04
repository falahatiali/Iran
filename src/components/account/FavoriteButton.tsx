/* The heart on a figure's page: works signed out (kept in this browser) and joins the account on sign-in. */
import './account.css'
import { useState, useSyncExternalStore } from 'react'
import { Link } from '@tanstack/react-router'
import { favoriteShelf as favoriteStore } from '../../lib/progress/shelf'
import { useSession } from '../comments/session'
import { toggleFavorite } from './sync'

export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const on = useSyncExternalStore(favoriteStore.subscribe, () => favoriteStore.has(slug), () => false)
  const { me } = useSession()
  const [hint, setHint] = useState(false)
  const [pop, setPop] = useState(0)
  async function click() {
    const next = !on
    setPop((n) => n + 1)
    await toggleFavorite(slug, next)
    setHint(next && !me)
  }
  return (
    <span className="ih-a-fav-wrap">
      <button type="button" className={`ih-a-fav ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => void click()}
        aria-label={on ? `برداشتن ${name} از شخصیت‌های محبوب` : `افزودن ${name} به شخصیت‌های محبوب`}>
        <svg key={pop} className={pop ? 'ih-a-fav-pop' : ''} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"
          fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M12 20.5s-7.5-4.6-9.3-9.4C1.4 7.6 3.6 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.6 0 5.8 3.6 4.5 7.1-1.8 4.8-9.3 9.4-9.3 9.4z" />
        </svg>
        <span>{on ? 'محبوب من' : 'افزودن به محبوب‌ها'}</span>
      </button>
      {hint && <span className="ih-a-fav-hint" role="status">در همین مرورگر نگه داشته شد. <Link to="/account/register" className="underline">با ساختن حساب</Link> در همه‌جا داشته باشید.</span>}
    </span>
  )
}
