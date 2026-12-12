import { useEffect } from 'react'
import { installCaravanSync } from '../home/caravanSync'
import { installAccountSync } from './sync'

/** Renders nothing: joins this browser's reading, hearts and caravan journey with the account while signed in (see ./sync). */
export function AccountSync() {
  useEffect(() => { installAccountSync(); installCaravanSync() }, [])
  return null
}
