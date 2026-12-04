import { useEffect } from 'react'
import { installAccountSync } from './sync'

/** Renders nothing: joins this browser's reading and hearts with the account while signed in (see ./sync). */
export function AccountSync() {
  useEffect(() => { installAccountSync() }, [])
  return null
}
