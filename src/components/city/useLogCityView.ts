import { useEffect } from 'react'
import { mutate } from '../comments/call'
import { logCityRequest } from '../../server/cityRequestsApi'

/** counts one view of a city dig for /admin/cities (anonymous: the server stores only the slug and the time) */
export function useLogCityView(slug: string) {
  useEffect(() => {
    const key = `iiraan-city-view:${slug}`
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1') } catch { /* private mode: log anyway */ }
    void mutate(logCityRequest, { kind: 'view', slug })
  }, [slug])
}
