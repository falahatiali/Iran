# «خط‌خوان» (`/khat-khan`)

One real line of an old manuscript a day. The reader types what they read (or reveals it word by word), the page checks
it against the verse in the site's own Divan of Hafez, then shows the modern text, which can be hidden again.

## Content rule

A line is included only if its crop was looked at word by word and every word is the word of the verse it points to.
When in doubt it is left out. Lines looked at and **left out** from this leaf: `1L`, `4R`, `5L`, `7L`, `8L`, `8R` of
the central block (a raised last word cut by the frame, an unclear first letter, a spelling that differs from the
corpus that could not be settled, or a bayt that is not in the corpus), and the worn right-hand hemistichs of the top
block (`t1r`, `t3r`, whose first words are rubbed) and `b1l` (its first letter). The leaf also carries a line that is not
in the site's text of the ghazal («چو مجنون…»); it is not used.

## Source

One leaf: Columbia University Libraries, Rare Book & Manuscript Library, MS Or 404 (Grey Box), «Leaf with ghazal of
Ḥāfiẓ», nasta‘liq, undated (the cataloguer: possibly 18th century), Internet Archive item `ldpd_14642709_000`, on
Wikimedia Commons as Public domain (`PD-old-100`). One complete ghazal (194) and parts of two others (130, 225). The
manuscript's bayts are in a different order from the corpus and it has one extra bayt; each line is matched on its
words, not on position.

Images: `scripts/khat-khan-crops.ts` downloads page 1 of the item's JP2 zip and cuts each box from `src/data/khat-khan/lines.ts`
(macOS: `sips` and `cwebp`) into `public/media/khat-khan/<id>.webp`, 720 px wide, about 11 KB each. Credit, shelfmark,
date, licence and its page are under every image.

## Answer key

Never stored with the line: `verseOf` reads the hemistich (ghazal, bayt, hemistich) from the site's Divan
(`divan.ghazal(n)`); a unit test checks that each line's verse exists and that no two lines share a hemistich.

## The check (`src/lib/khat/model.ts`)

Words are compared plain: no vowel marks, one kind of yeh/kaf/heh/alef, no ZWNJ or punctuation. *Exact*: same letters;
*close*: a few letters off, or at most one word wrong (the differing word is shown); otherwise *different* with the
words not found. Spacing around ZWNJ never counts as an error.

## The day

Line of the day = whole days since 2026-12-31 (the reader's own date, chosen after the page loads) modulo the number of
lines; lines are ordered easy first (by length). The archive lists earlier days, newest first. Solved line ids stay in
`localStorage` (`ih.khat.v1`); only anonymous steps (`khat-khan`: open, try, read, reveal, archive) are logged.

## To add more

Another leaf or manuscript with a clear free licence: add its credit block and boxes, run the crop script, look at every
crop, and keep only lines you can read word by word.
