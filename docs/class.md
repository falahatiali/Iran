# «کلاس من» (`/class`)

A teacher makes a class, adds lessons, and gives the class its link. Students come in with a first name, read the
lesson's page and answer its questions. The teacher sees the class table. Nobody needs an account.

## Who is who

- **The teacher** holds the class's secret key. The server makes it once (`randomBytes(32)`), returns it to the
  browser that made the class and keeps only its SHA-256 hash. The browser keeps the key in `ih.class.v1`. The
  «پیوند معلم» carries it after the `#` (`/class/<code>#k=<key>`), which browsers never send to a server; the page
  stores it and cleans the address. Every teacher's call sends the key in the request body.
- **A student** is the random key the browser keeps for games (`lib/share/player.ts`) and the first name they
  wrote. A student sees only their own scores. The page asks for a first name only.

## Lessons

A lesson is a topic and a seed (`lib/class/lessons.ts`):

- a dynasty with at least three rulers: its page to read, then eight questions made from the site's own data (its
  rulers and the order they came in, its capitals, its era, dynasties that began before and after it);
- or the mixed quiz: the ten questions of a cup.

Nothing is written by hand, so a correction to the data corrects the lesson. A capital line that is a description
and not a list is never asked about. Everyone in a class gets the same questions.

## Scores

Questions reach the browser without their answers; the server counts the picks. The **first** try is the score in
the teacher's table; later tries are practice (the table shows how many tries there were). After a try the student
sees each answer, the fact behind it and its page.

## The teacher's desk

The class link and an invitation card (four sizes), lessons (add, look at the questions, remove), the table (first
score per lesson, average, print, CSV for a spreadsheet, take a student out), rename, the teacher's link, delete.
The table refreshes every twenty seconds while the desk is open.

## Limits and keeping

10 classes a day per browser, 30 lessons and 200 students per class. Of a student only the first name and the
scores are kept. A teacher can remove a student or the whole class; a class nobody touches for 400 days is deleted
(tables in migration `c0032_class`, all cascading from `classes`).

`/class/<code>` is `noindex`, out of the sitemap and never prerendered. The older printable sheet stays at
`/classroom`.

## Steps logged (`my-class`)

`open` (`view`: home, teacher, student, guest, missing), `create`, `join`, `add-lesson`, `remove-lesson`,
`lesson-peek`, `lesson-read`, `lesson-start`, `lesson-done` (score, total, counted, tries), `copy-link`,
`copy-teacher-link`, `table-print`, `table-csv`, `remove-student`, `rename`, `delete-class`, and the share card's
own steps. Never a name.

## Files

`src/lib/class/` (lessons, model; tested), `src/server/class/` (store, service, card; tested on a real SQLite
file), `src/server/classApi.ts`, `src/lib/og/classCard.ts`, `src/components/class/`, `src/routes/class/`,
`src/routes/card/class/`, `e2e/class.spec.ts`.
