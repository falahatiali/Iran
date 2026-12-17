# «تو کدام چهرهٔ تاریخی؟» (`/whoami`)

Twelve questions, then the figure of Iran's history nearest to the reader: one of 24 rulers, thinkers and poets,
with reasons and references, and a card to send. It replaces the older six-question «کدام فرمانروا؟».

## The three layers, kept apart

- **Evidence**: every reason shown is a sentence taken word for word from the figure's own page on this site
  (`/thinkers/*`, `/poets/*`, or the ruler's line), shown in quotation marks under «از صفحهٔ او در سایت», with that
  page's references. `src/lib/whoami/model.test.ts` fails if a quote is not on the page.
- **The game's reading**: which figure a set of answers lands on is the site's own playful matching. The page and
  the card say so: «این یک سرگرمی است، نه داوری تاریخ».
- Nothing about a figure is written here for the first time, and there is no portrait: the card is words and drawn
  shapes only.

## How it works

- `src/data/whoami/questions.ts`: 12 questions, 4 answers each, every answer worth two points over ten traits.
  **The order of questions and answers is fixed**: a result is the twelve answers in four letters (`a` + 4
  base64url). To change the test, add a new version letter.
- `src/data/whoami/figures.ts`: each figure's traits (1 to 3) and the sentence that stands for each.
- `src/lib/whoami/model.ts`: the nearest figure by cosine between the reader's and the figure's traits, so a
  figure with many traits has no head start. A test checks that every figure can be reached.
- `/whoami/r/<code>?n=`: the shared result, worked out again from the code; `noindex`, not prerendered. A reader
  who has taken the test sees their own figure beside it.
- `/card/whoami/<code>/<size>?n=`: the card (`src/lib/og/whoamiCard.ts`) through `src/server/og/draw.ts`.

## Privacy

The answers stay in the browser (`localStorage` `ih.whoami.v1`) and in the shared link. Names pass `cleanName`.

## Steps (feature `whoami`)

`open` (returning), `start`, `answer` (q, pick) for each question, `back`, `result` (figure, kind, percent, trait),
`open-figure` (figure, place), `name`, `pick-size`, `share` (method), `save-image`, `copy-link`, `retake`; on a
shared result `result-open` (figure, has_own) and `take-test`.
