# «نامه می‌رسد» (`/replay`)

A dated, published source served to a reader in instalments, at the gaps between its own dates, each reader on
their own clock. The first series is Nasir Khusraw's Safarnameh. The engine knows nothing about which source it
serves: a new series is one data file and one line in `src/data/replay/index.ts`.

## What the reader does

- `/replay` is the shelf; `/replay/<series>` is the reader's own journey: «شروع سفر از امروز», then the instalments
  that have arrived (newest first), the countdown to the next, and nothing of what has not arrived (no titles).
- Each open instalment can be sent as a link, `/replay/n/<series>/<id>?from=<sender's start day>`. The page opens
  only if the instalment had arrived on the sender's journey (or has on the reader's own); otherwise it shows the
  invitation and none of the text. It is noindex, never prerendered, and its preview says nothing of the text.
- Restart is a two-step button. Steps go to the step log as feature `replay`.

## Honest limits

- Days of the journey are real calendar days of the reader's own clock. A clock set back counts as day 0; set
  forward, it opens more. The gating is a reading rule, not a lock: the texts of unopened instalments are in the
  page's JavaScript. Say so if asked; do not describe it as protected.
- Source days come from the dates the text gives, on the civil Hijri calendar (`hijriDay`), which can be a day or
  two off the observed calendar of the 5th century. Only the distance between two dates is ever used.
- The scale is stated on the page in plain words (series scale 7: one reader day = one week of the journey).

## Source: Safarnameh (series `safarnameh`)

- Text: Ganjoor, `https://ganjoor.net/naserkhosro/safarname/sh<n>`; Ganjoor names «کتابخانهٔ تصوف» as its source and
  does not name the editor or printed edition, so the page does not either. The text is old and in the public domain.
- 17 whole sections that carry a full date (day, month and year) in their own words: 3, 5, 7, 8, 11, 14, 16, 18, 21,
  26, 36, 53, 56, 66, 80, 94, 100. `scripts/replay-safarnameh.ts` fetches them verbatim (asserting each title and
  link) into `src/data/safarnameh/sections/<n>.json`, all 100 sections, shared with the book (excluded from the Persian style check: it is quoted text).
- Each instalment names the dating words (`anchor`); a unit test checks they are in the text. The only editor's
  note (section 3) restates what the text says and is shown apart and labelled as ours.
- Layers stay apart in the UI: the passage (source), the editor's note (ours), the citation.

## Account

A guest's start days live in `localStorage` (`ih.replay.v1`). When signed in, `syncReplay` (membershipApi,
`membership/service.ts`) joins them with the table `replay_journeys` (migration `c0051_replay`): per series the copy
set last wins. Sign-out clears the local copy. Client: `src/components/replay/sync.ts`, installed from `GameSync`.

## Not built

Reminders by email or push (optional in the brief): they need a sender and consent text, and would store an address
per journey. Left for later.
