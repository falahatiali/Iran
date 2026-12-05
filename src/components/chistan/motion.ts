/** True when the reader asked the system for less motion; the game then skips bursts, flips and count-ups. */
export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
