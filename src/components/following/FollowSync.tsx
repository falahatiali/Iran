import { useEffect } from 'react'
import { installFollowSync } from './sync'

/** Renders nothing: joins this browser's followed list with the account while signed in (see ./sync). */
export function FollowSync() {
  useEffect(() => { installFollowSync() }, [])
  return null
}
