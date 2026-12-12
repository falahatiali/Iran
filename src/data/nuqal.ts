/** «نقال»: stories to listen to. This file is only the shelf: each story points to a page of the site that already
 * carries its sources, and the spoken text must be that page's text read aloud, nothing added. `audio` stays absent until
 * a recording exists (a human voice, or a synthetic one said so plainly in `voice`); the page then shows the player. */

export interface StoryAudio {
  /** site-relative file under /media/nuqal/, never a third-party host */
  src: string
  mime: 'audio/mpeg' | 'audio/mp4' | 'audio/ogg'
  bytes: number
  seconds: number
  voice: 'human' | 'synthetic'
  /** who read it, or which tool made the voice: shown on the page */
  credit: string
  /** the day the recording was published, YYYY-MM-DD */
  published: string
}

export interface Story {
  slug: string
  title: string
  /** the page whose text is read */
  read: { href: string; label: string }
  audio?: StoryAudio
}

export const STORIES: readonly Story[] = [
  { slug: 'carrhae', title: 'نبرد حران', read: { href: '/battle/carrhae', label: 'نبرد حران، با نمودار و منبع‌ها' } },
]

export const storyBySlug = (slug: string) => STORIES.find((s) => s.slug === slug)
export const recorded = (): Story[] => STORIES.filter((s) => s.audio)
