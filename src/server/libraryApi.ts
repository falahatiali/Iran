/* HTTP edge of the reader's shelf: reading progress and favorite figures (the browser's copy merges in here), suggestions. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, guard, signedIn, v } from './http'

export interface ReadingEntryInput { key: string; path: string; title: string; kind: string; percent: number; updatedAt: number; completedAt?: number | null }

export const syncReading = createServerFn({ method: 'POST' })
  .validator(v<{ entries: ReadingEntryInput[] }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncReading(await signedIn(s), data.entries ?? []) }))

export const clearReading = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => { checkCsrf(); return s.clearReading(await signedIn(s)) }))

export const getSuggestions = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.suggestions(await signedIn(s))))

export const getFavorites = createServerFn({ method: 'POST' }).handler(async () => guard(async (s) => s.favorites(await signedIn(s))))

export const setFavorite = createServerFn({ method: 'POST' })
  .validator(v<{ slug: string; on: boolean }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.setFavorite(await signedIn(s), data.slug, data.on) }))

export const syncFavorites = createServerFn({ method: 'POST' })
  .validator(v<{ slugs: string[] }>())
  .handler(async ({ data }) => guard(async (s) => { checkCsrf(); return s.syncFavorites(await signedIn(s), data.slugs ?? []) }))
