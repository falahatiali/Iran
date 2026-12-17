# «کارت تبریک یلدا و نوروز» (`/greeting`)

A reader makes a greeting card and sends it: a verse the site already holds, one of six designs, one of the fixed greeting lines, and two optional names («برای» and «از طرف»). The card is an image in four sizes.

## What a reader sees

| Where | What |
| --- | --- |
| `/greeting` | Two doors: Yalda and Nowruz, each with a sample card. |
| `/greeting/yalda`, `/greeting/nowruz` | The studio: 1 the verse (filter by poet, «بیت تصادفی»), 2 the design, 3 the greeting line, 4 the names. The card is redrawn after each choice. Sizes: story 1080×1920, post 1080×1350, square 1080×1080, wide 1200×630. Buttons: «فرستادن کارت» (the system share sheet with the image file, where the browser has one), «ذخیرهٔ تصویر», Telegram, WhatsApp, «رونوشت پیوند». |
| `/greeting/card/<occasion>/<verse>/<design>?g=&y=&to=&n=` | The page a shared link opens. Its link preview is the card itself. It shows the card, the verse with its place in the book and a link to the poem on the site and on Ganjoor, «با یک کارت به … جواب بده» (opens the studio with «برای» filled in) and «کارت خودت را بساز». `noindex`. |
| `/festivals/yalda`, `/festivals/nowruz`, `/explore` | A link to the studio. |

## Rules

- **No invented verse.** `src/data/greeting/verses.ts` holds each verse with the place it was copied from (`ref`): a Hafez ghazal and bayt, a Shahnameh couplet, or a Khayyam quatrain, all from the texts under `src/data/library` and `src/data/shahnameh`. `verses.test.ts` reads those files again and fails if a single letter differs. To add a verse, add it with its `ref`; the test tells you if the text is not the book's.
- **No free text on a card.** The greeting lines are a fixed list (`GREETINGS` in `src/lib/greeting/model.ts`). The names pass through `cleanName` (letters of the Persian or Latin alphabets only, at most 24; digits, punctuation, emoji and bidi controls are dropped), the same rule as the birthday card.
- **No image from outside.** Every ornament (pomegranate, cypress and moon, star-and-cross tiles, blossom, sprouted wheat, paisley) is drawn from plain shapes in `src/lib/og/greetingCard.ts`. There is no photo and so no licence to track. The fonts are the card fonts already in `scripts/og/fonts` (Vazirmatn, Noto Nastaliq Urdu; both OFL).
- **Names are not stored.** They live only in the card's own link. They are never sent to analytics or to the step log: a step says only *whether* a name was written.
- **The year.** A Yalda card carries the year it is made in; a Nowruz card the coming Nowruz (`cardYear`). The year travels in the link (`y`), so an old link keeps saying what it said.

## Drawing (`src/server/greeting/cardRender.ts`)

The image route `/card/greeting/<occasion>/<verse>/<design>/<size>` draws the SVG with resvg, like the birthday cards. Drawing is CPU work, and many ask at once on the evening of Yalda, so: two drawings at a time, up to 40 waiting for at most 8 seconds, and the last 120 cards kept in memory (the share sheet and the opened link ask for the same card again at once). When the line is full the answer is `503` with `Retry-After`; the studio asks again by itself up to four times. Answers carry `Cache-Control: public, s-maxage=604800`.

`/card/**` and `/greeting/card/**` are never prerendered (`vite.config.ts`).

## Steps reported (feature `yalda-card`)

Through `src/lib/share/steps.ts` (`step(feature, name, props)`), which sends the GA event `feature_step` and feeds any sink registered with `addStepSink` (the admin's own log). Props are ids and flags only.

| Step | When | Props |
| --- | --- | --- |
| `open` | the studio opens | `occasion`, `reply` (came from «جواب بده»), `preset` |
| `pick-verse` | a verse is chosen | `occasion`, `verse`, `how` (`list`, `random`) |
| `pick-design`, `pick-line`, `pick-size` | a choice changes | `occasion`, and `design` / `line` / `size` |
| `name-set` | a name field is first typed in | `occasion`, `which` (`to`, `from`); never the name |
| `share` | the share sheet, Telegram or WhatsApp | `occasion`, `verse`, `design`, `size`, `line`, `to`, `from` (true/false), `method` |
| `save-image`, `copy-link` | the buttons | the same, without `method` |
| `card-open` | a shared card's page is opened | `occasion`, `verse`, `design`, `to`, `from` |
| `reply`, `make-own` | the buttons on a shared card's page | `occasion` |

## Code and tests

| Piece | Where |
| --- | --- |
| Verses | `src/data/greeting/verses.ts` (+ `.test.ts`) |
| Card model, links | `src/lib/greeting/model.ts` (+ `.test.ts`, which also draws every verse in every design and size) |
| Drawing | `src/lib/og/greetingCard.ts` |
| Image route, queue | `src/server/greeting/cardRender.ts`, `src/routes/card/greeting/$occasion/$verse/$design/$size.ts` |
| Pages | `src/routes/greeting/**`, `src/components/greeting/{GreetingStudio.tsx,greeting.css}` |
| Steps | `src/lib/share/steps.ts` (+ `.test.ts`) |
| Through the UI | `e2e/greeting.spec.ts` |
