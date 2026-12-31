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

## The end of a round

`RoundEnd.tsx`: the score, the squares of the round, the record of this kind, the places not found at the first tap,
the nearest goal of «ایرانِ من» («فقط ۳ شهرستان تا کامل شدن فارس») and links to the page of every place asked. Its
largest button is «اشتباه‌هایم را جبران کنم» when something was missed, else «دوباره».

- The make-up round (`makeupRound` in `src/lib/mapgame/practice.ts`): every missed place, then its nearest
  neighbours (for a county, town or village: in its own province) until there are ten. It is practice.
- Records per kind and the coloured map are kept in `localStorage` (`ih_mapgame_mine_v1`), not on the account: an
  honest copy on the server would need each round checked there and a table on both databases.

## «ایرانِ من»

`src/lib/mapgame/mine.ts` and `MineMap.tsx` (its own chunk). A province or county found at the first tap, in any
round and in the endless game, is counted: once مفرغ, three times سیم, six times زر. The tab shows x of 31 provinces
and y of the counties, a province's counties on a tap, and «این بخش را قوی کن»: the provinces found least while one
is still uncoloured, after that the counties found least in the weakest province. That round is practice.

## One line about a place

`scripts/mapgame-facts.ts` writes `src/data/mapgame/facts.ts` from data the site already holds, nothing written
anew: for a province the first dated note of its page, else its census figure from the same file; for a big city or
a county's centre the number of national-heritage records its city page lists, with the name of one of them. A city
without such a record gets no line, and towns and villages get none. The file is a chunk of its own, fetched after
the first answer. Run the script again when those data change.

## «ده پرسش امروز» and a friend's round

Both are `seededRound` (five provinces and five big cities drawn from a number): for the day the number is the
Tehran date (`tehranDaySeed`), so it is the same for everyone with no call to the server. The first result of the
day is kept in `localStorage` (`ih_mapgame_daily`); later goes say they are practice. The share text is the score and
ten squares, never a name. There is no percentile: it would need scored rounds checked on the server.

Every mixed round is drawn from a number too, so its end offers a link `/mapgame?c=<number>&r=<ten 0/1>`. Whoever
opens it plays the same ten questions and sees both results side by side. The result in a link is the sender's word;
nothing checks it and nothing is stored.

None of these (make-up, strengthening, daily, friend) sends a score, so the public table never counts them.

## Steps for the admin

Feature `mapgame`: `open`, `start`, `finish`, `explore`, `city-open`, `sound`, `fakes`, `endless-start`,
`endless-rule`, `endless-boss`, `endless-boss-won`, `endless-end`, `endless-share`, `mine`, `strengthen`, `makeup`,
`friend-open`, `share`. Props are ids and numbers only.
