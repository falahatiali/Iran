/* «Reduce motion» for every motion/react animation on the site, without a <MotionConfig> at the root: a root
 * provider would put the motion library (about 46 KB gzipped) into every page's first download, even pages that
 * never animate. Instead the shared global flag follows the reader's system setting; pages that animate still load
 * motion with their own chunk. With the setting on, animations jump to their end state (opacity included), which is
 * stricter than MotionConfig's reducedMotion="user" (that one keeps fades). */
import { MotionGlobalConfig } from 'motion'

const QUERY = '(prefers-reduced-motion: reduce)'

/** Wires the flag to the media query; returns the unsubscribe. Safe to call more than once. */
export function installReducedMotion(win: Pick<Window, 'matchMedia'> | undefined = typeof window === 'undefined' ? undefined : window): () => void {
  if (!win?.matchMedia) return () => undefined
  const mq = win.matchMedia(QUERY)
  const apply = () => { MotionGlobalConfig.skipAnimations = mq.matches }
  apply()
  mq.addEventListener?.('change', apply)
  return () => mq.removeEventListener?.('change', apply)
}
