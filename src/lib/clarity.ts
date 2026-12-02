/** Microsoft Clarity. The project ID is public (it ships in every page), not a secret. */
export const CLARITY_ID: string = import.meta.env?.VITE_CLARITY_ID ?? 'zn09shucfm'

/** Production builds only; an empty VITE_CLARITY_ID turns Clarity off. */
export const clarityEnabled = (prod: boolean = import.meta.env?.PROD ?? false, id: string = CLARITY_ID) =>
  prod && /^[a-z0-9]+$/i.test(id)

export type ClarityChoice = 'granted' | 'denied'

type ClarityFn = (...args: unknown[]) => void
export type ClarityWindow = {
  clarity?: ClarityFn
  __iiraanLoadClarity?: () => void
}

/** Tell Clarity about a choice; never grants ad_Storage. Loads the tag only after analytics consent. */
export function applyClarityConsent(choice: ClarityChoice, w: ClarityWindow = window as unknown as ClarityWindow) {
  if (choice === 'granted') {
    w.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
    w.__iiraanLoadClarity?.()
    return
  }
  w.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' })
  w.clarity?.('consent', false)
}
