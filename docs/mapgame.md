# «نقشه‌بازی» (`/mapgame`)

One page, one SVG map of the provinces (no tiles, no images). Lists of places are small generated files, each its own
chunk, fetched when a mode first needs it.

## Modes

| Tab | What is asked | Counts for «تالار نقشه‌شناسان» |
| --- | --- | --- |
| آمیخته، استان‌ها، شهرهای بزرگ، شهرستان‌ها، شهرهای کوچک، روستاها | ten questions, two tries each | yes: right answers − 4, two rounds a day (`src/lib/leaderboard/rules.ts`) |
| the same with «مگه داریم؟» on | ten questions, three of them invented names | no: practice |
| ایرانِ بی‌پایان | endless, three lives | no: practice |
| گشت روی نقشه | nothing, a free map | no |

A practice round and an endless run are reported to `game_plays` **without a score**, and the table only reads rows
that have one (`playLines` in `src/server/leaderboard/service.ts`); `service.test.ts` holds that. Their numbers travel
in `meta` for the admin's report.

## The feel of a tap (all modes)

- Right: a green ring where the tap landed and two short notes; the first note rises a semitone with each right answer
  in a row, up to an octave (`pitchFor`). Wrong: a short shake, two low notes.
- Sound is made by WebAudio (`src/lib/mapgame/sound.ts`), no audio file. It only ever plays from a tap, and the switch
  «صدا روشن است / خاموش است» is kept in `localStorage` (`ih_mapgame_sound`).
- After a wrong tap a hint gives the distance and the direction («فقط ۱۲ کیلومتر، کمی به شمال»). For a dot it is the
  straight line; for a province it is the distance to its border. One map unit is about 2.2 km.
- After two wrong taps the answer is shown, and it stays faintly marked (`data-ghost`) until the round ends.
- With `prefers-reduced-motion` there is no ring, no shake and no drifting; the game itself is unchanged.

## «نقشهٔ بی‌رحم»

Fixed templates in `src/lib/mapgame/tease.ts`, filled from the real mistake: the distance, the direction, and where the
tap fell (`src/lib/mapgame/where.ts`: Persian Gulf, Sea of Oman, Caspian, across the border, desert). No model writes
them. They tease the tap only, never a town, a province or its people. A tap on the sea while a province is asked
costs no try. The shores and the two deserts in `where.ts` are rough outlines for a hint and a joke, not map data.

## «مگه داریم؟»

`src/data/mapgame/fakes.ts`: invented names, each a harmless thing with a place ending. `thrill.test.ts` fails if one
of them is a name in any list of the game (provinces, capitals, cities, counties and their centres, towns, villages
and their دهستان), if one holds the name of a province or big city, or a rude or group word. The check is against the
game's own lists only: it cannot know every village of Iran.

## «ایرانِ بی‌پایان»

Rules in `src/lib/mapgame/endless.ts` (no screen in them), drawn by `EndlessGame.tsx` (its own chunk).

- Three lives; a wrong answer costs one and shows the right place.
- Stages by right answers: 0–4 provinces; 5–9 the thirty largest cities and some provinces; 10–14 cities and
  counties; 15+ counties and small towns, with some cities and provinces.
- After every five right answers a rule switches on and stays: «ایرانِ نامرئی» (5), «سیل بزرگ» (10), «طوفان شن» (15),
  «زمین سوخته» (20), and at 25 the outline goes too and six big cities are the only landmarks.
- The flood rises with time while a question is open; a right answer pushes it back. A place under water has 12
  seconds; this and the boss are the only clocks. Both wait while a banner is on the screen.
- Every tenth question is «غول آخر»: five county centres of one province, near each other, in 20 seconds without a
  mistake. Winning gives a life back (never more than three), sends the water back and heals burnt provinces. Losing
  costs no life.
- From stage 1 on, about one question in seven is an invented name, never two in a row.
- The end screen gives the questions survived, what took the last life, the best run (kept in `localStorage`,
  `ih_mapgame_endless_best`; not on the account) and a result card drawn on a canvas in the browser.

## Steps for the admin

Feature `mapgame`: `open`, `start`, `finish`, `explore`, `city-open`, `sound`, `fakes`, `endless-start`,
`endless-rule`, `endless-boss`, `endless-boss-won`, `endless-end`, `endless-share`. Props are ids and numbers only.
