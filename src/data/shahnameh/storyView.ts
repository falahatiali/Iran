/** Which pane a Shahnameh story page should open on. */
export type StoryView = 'tale' | 'poem' | 'secrets'

export type StoryViewSearch = {
  view?: 'poem' | 'secrets'
}

/** Keep ?view=poem and ?view=secrets; anything else (including the default tale) is dropped. */
export function parseStoryViewSearch(search: Record<string, unknown>): StoryViewSearch {
  if (search.view === 'poem') return { view: 'poem' }
  if (search.view === 'secrets') return { view: 'secrets' }
  return {}
}

/**
 * Open the full poem when the URL asks for it:
 * `?view=poem`, `#poem`, or a verse/scene deep link (`#v-…`, `#scene-…`).
 * `?view=secrets` or a `#raz-…` link opens the «رازها» tab.
 */
export function storyViewFromLocation(search: string, hash: string): StoryView {
  const query = search.startsWith('?') ? search.slice(1) : search
  const view = new URLSearchParams(query).get('view')
  if (view === 'poem') return 'poem'
  let id = hash.startsWith('#') ? hash.slice(1) : hash
  try {
    id = decodeURIComponent(id)
  } catch {
    /* keep the raw hash if it is not URI-encoded */
  }
  if (id === 'poem' || id === 'read' || id.startsWith('read-') || id.startsWith('v-') || id.startsWith('scene-')) return 'poem'
  if (view === 'secrets' || id === 'raz' || id.startsWith('raz-')) return 'secrets'
  return 'tale'
}
