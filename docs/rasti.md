# «راستش را بگو» (`/rasti`)

A checker for famous sentences that circulate with a name on them. The reader pastes a sentence; the page finds the
nearest sentence we have checked and shows its verdict and sources. If nothing is near enough, it says
**«این جمله را هنوز بررسی نکرده‌ایم»** and shows no verdict. It never guesses.

## Parts

| Part | File |
| --- | --- |
| Curated entries and the four verdicts | `src/data/rasti/entries.ts` |
| Matching (letters-only normalising, letter-pair similarity, threshold) | `src/lib/rasti/model.ts` |
| Page and entry page | `src/components/rasti/RastiView.tsx`, routes `src/routes/rasti/` |
| Card (4 sizes, drawn on request, only for curated ids) | `src/lib/og/rastiCard.ts`, `src/server/rasti/cardRender.ts`, `/card/rasti/<id>/<size>` |
| Tests | `src/lib/rasti/model.test.ts`, `src/data/rasti/entries.test.ts`, `src/lib/og/rastiCard.test.ts`, `e2e/rasti.spec.ts` |

## The four verdicts

- **مستند**: the sentence, or the same words in another spelling or order, is in the named source.
- **تحریف‌شده**: the source has it but a word or the meaning was changed. Needs a source with a locator.
- **انتساب نادرست**: it is by someone else, and a named source says so. Needs a source with a locator.
- **سند کافی پیدا نشد**: we searched where the entry says we searched and did not find it. This is **not** a claim that it is false.

A negative verdict about an ancient figure (Cyrus, Darius, Zoroaster) needs a published scholar who says so.
Searching alone only ever supports «سند کافی پیدا نشد». No entry in this first set claims more.

## How «found / not found» was decided

- Poets of the site's library: every probe is looked up by `entries.test.ts` in the JSON files of `src/data/library`
  and `src/data/shahnameh/poems`, after the letters-only normalising (marks, ZWNJ, spacing, Arabic yeh and kaf).
  The page says «در همین مجموعهٔ آثار یافت شد / نشد»; it does not say «not in the poet's works».
- The site holds only 21 story files of the Shahnameh, so Ferdowsi's entries were checked against the **full Ganjoor
  text** (857 poems under `/ferdousi/shahname`, Moscow-edition based, fetched on 2026-12-31 and not stored in the repo).
  Those claims are marked `how: 'scan'` and are not re-run by a test; they are repeatable with the Ganjoor API.
  Other editions of the Shahnameh have lines this text lacks, and the entries say so.
- Ancient texts: Arrian (E. J. Chinnock's 1884 translation, public domain, read in the Project Gutenberg text) and
  R. G. Kent's *Old Persian* (second edition, 1953, read in the Internet Archive scan). Kent is in copyright, so the
  Persian wording of the Darius entries is our own rendering of his meaning and no English is quoted.

## Entries (12)

See `entries.ts`. Verdicts: documented ×7 (Saadi ×2, Ferdowsi ×2, Cyrus's tomb as Arrian reports it, Darius DPd and DB IV),
not found ×5 (Ferdowsi ×3, Rumi ×1; the Rumi one is checked against the library's Masnavi and Shams, which is not the
full corpus).

## Left out on purpose

Anything a circulating sentence could only be judged on by a source I could not read from here: Encyclopaedia Iranica
refuses automated requests, so no negative verdict about Cyrus, Darius or Zoroaster is given. A sentence attributed to
Zoroaster, to Khayyam or to Hafez beyond the library was not added without a source I could open.

## For the owner's second look

- `ferdowsi-hame-sar`: «مستند» for the first half and a difference in the second half. If another edition has the
  circulating second half, the verdict stays and the note changes.
- `cyrus-tomb`: «مستند» here means «a late ancient report exists». The inscription itself is not extant, and the page says so.
- `rumi-vasl-fasl`: «سند کافی پیدا نشد» against only the library's Masnavi and Shams. If the owner has the full
  Divan-e Shams, this one should be re-checked there first.
- `ferdowsi-iran-nabashad`, `ferdowsi-gahvare`, `ferdowsi-daregh-iran`: absent from the Ganjoor Shahnameh text.
  Other editions could differ; the verdict stays the cautious one.

## Not done

Quotes of Zoroaster, Khayyam's ruba'is (their attribution is a scholarly problem of its own and needs a named
scholarly source), Hafez beyond what the library holds, and contributions from readers (only a link to `/contribute`).
