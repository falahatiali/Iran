/* Build-time only (the script and the tests): reads every poem file. Pages never import this. */
import { POEM_SLUGS, loadStoryPoem } from '../poems/load'
import type { StoryPoemText } from '../poems/types'
import { countPeople } from '../../../lib/shahnameh/count'
import { allPeople, kin } from './people'
import { dad } from './dad'
import type { BaytRef, DossierStats } from './types'
import { readyStories } from '../index'

export function quotedBayts(): BaytRef[] {
  return [...kin.flatMap((k) => (k.src ? [k.src] : [])), ...Object.values(dad).flatMap((d) => d.entries.flatMap((e) => e.bayts))]
}

export async function buildDossierStats(): Promise<DossierStats> {
  const poems: StoryPoemText[] = []
  for (const slug of POEM_SLUGS) { const p = await loadStoryPoem(slug); if (p) poems.push(p) }
  const titles = new Map(readyStories.map((s) => [s.slug, s.title]))
  return { stories: poems.map((p) => [p.slug, titles.get(p.slug) ?? p.slug]), ...countPeople(poems, allPeople, quotedBayts()) }
}
