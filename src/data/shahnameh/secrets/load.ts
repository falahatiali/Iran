import type { StorySecrets } from './types'

/** Stories that have a «رازها» tab. The data is fetched only when that tab opens. */
export const SECRET_SLUGS = ['sohrab'] as const

export function hasSecrets(slug: string): boolean {
  return (SECRET_SLUGS as readonly string[]).includes(slug)
}

export async function loadSecrets(slug: string): Promise<StorySecrets | undefined> {
  switch (slug) {
    case 'sohrab': return (await import('./sohrab')).sohrabSecrets
    default: return undefined
  }
}
