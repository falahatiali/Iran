# «ایران در یک دقیقه» (`/minute`)

The leaf of a day («برگ امروز», `docs/today.md` and `server/today/leaf.ts`) told as a vertical story of five to
eight frames that plays for under a minute. `/minute` is the reader's own Tehran day; `/minute/MM-DD` is the day in
its address.

## What is on a frame

Only the leaf's own words (`lib/minute/model.ts`, pure and tested):

| Frame | Words | Layer shown |
| --- | --- | --- |
| open | the day, and the Gregorian day it falls on | none |
| lead | the leaf's title, its date as the source gives it, how many years ago | شواهد تاریخی |
| story (up to two) | the leaf's account, cut only at sentence ends; a Wikidata lead has its one-line description | شواهد تاریخی |
| lens | «نگاه ما» of a written leaf, when it has one | نگاه ما (تفسیر) |
| also | up to four other entries of the very day, with their year | شواهد تاریخی |
| sources | the titles of the lead's sources (their links are on the leaf) | none |
| close | the invitation to come back | none |

The account and the site's reading never share a frame, and each says which it is. When a text is longer than its
frames, the frame says «ادامه در برگ امروز». Nothing is written for the story.

A frame's seconds follow the length of its text; when they add up to more than sixty, every frame gives up its
share. A reader who asked for reduced motion starts the story by hand.

## Taking it away

- **Image**: «عکس همین قاب» fetches the frame as a PNG (`/card/minute/<MM-DD>/<frame>/story`, 1080×1920, drawn by
  the server like every other card) and opens the share sheet or downloads it.
- **Video**: «ویدیوی کل استوری» draws those same images on a canvas, each for its seconds, with a short cross-fade
  and a slight approach, and records the canvas with `MediaRecorder` (`components/minute/record.ts`): mp4 where the
  browser can, else webm; 720×1280, silent. It is made in the reader's browser in real time (as long as the story),
  nothing is uploaded and no library is loaded. A browser without `MediaRecorder` has no video button; a tab that is
  hidden while recording stops and says why.
- On the image, a source whose name has Latin letters is counted but not drawn: the card font lacks some
  transliteration letters, and a source's name must not appear with letters missing. The page shows every name.

`/minute/MM-DD` is `noindex` and never prerendered: the leaf (`/today/MM-DD`) is the page for search engines. Its
link preview is the wide image of the lead frame.

## Steps logged (`one-minute`)

`open` (key, frames, seconds, today, auto), `frame` (to, kind, how), `play`, `pause`, `finish`, `replay`,
`save-image` (frame, kind, method), `image-fail`, `video-start`, `video-done` (kb, took, type), `video-fail` (why),
`save-video`, `share-video`, `copy-link`, `open-leaf`.

## Files

`src/lib/minute/model.ts`, `src/lib/og/minuteCard.ts`, `src/server/minute/` (story, card), `src/server/minuteApi.ts`,
`src/components/minute/` (page, recorder, styles), `src/routes/minute/`, `src/routes/card/minute/`,
`e2e/minute.spec.ts`.
