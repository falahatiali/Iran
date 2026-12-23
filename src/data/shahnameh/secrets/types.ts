/* «رازها»: the hidden structure of one Shahnameh story.
 * A verse is never typed here. Every quotation is a reference (part id on Ganjoor + bayt number) and the page
 * prints the bayt from the poem text itself, so no line can be invented or misquoted.
 * Three layers stay apart: Ferdowsi's text (the verses), what the text reports (`what`, `said`), and the
 * site's own reading (`ourReading`), which the page labels as ours. */

export type VerseRef = { ganjoorId: number; n: number }

/** What a person knows, at one moment, about the truth the story turns on. */
export type Knowing = 'knows' | 'hides' | 'suspects' | 'unaware'

export type Witness = {
  who: string
  state: Knowing
  note: string
}

export type ClosedDoor = {
  id: string
  title: string
  /** who shut it */
  closer: string
  what: string[]
  verses: VerseRef[]
  witnesses: Witness[]
}

export type Banner = {
  id: string
  /** the figure on the banner, in the poem's own word */
  device: string
  /** the colour of the pavilion as the poem gives it, or '' when it gives none */
  tent: string
  /** CSS colours for the cloth and its ink */
  cloth: string
  ink: string
  /** what Hojir answers */
  said: string
  owner: string
  /** true when Hojir's answer hides the owner */
  hidden?: boolean
  verses: VerseRef[]
}

export type WeavePreset = {
  id: string
  label: string
  words: string[]
  note?: string
}

export type StorySecrets = {
  slug: string
  lede: string
  weave: {
    intro: string
    presets: WeavePreset[]
  }
  doors: {
    intro: string
    /** the order that shuts the doors before the story begins */
    lock: { title: string; what: string; verses: VerseRef[] }
    list: ClosedDoor[]
    /** Ferdowsi's own word on fate, next to our reading */
    fate: { what: string; verses: VerseRef[] }
    ourReading: string[]
  }
  banners: {
    intro: string
    list: Banner[]
    /** why Hojir hides the name, in his own thought */
    reason: { what: string; verses: VerseRef[] }
  }
}
