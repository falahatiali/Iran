# «قباله‌خانه» (`/qabaleh`)

Real private documents as plain-Persian case files. Seven are shipped: a right to build over a gateway portico (Cowley no. 5,
471 BCE), a dispute over land closed by oath and a deed of renunciation (no. 6, 465), a deed of gift of a house and land to a
daughter (no. 8, 460), a loan with interest and pledge (no. 10, 456), a house given in return for goods (no. 13, 447), a
settlement after an oath (no. 14, c. 441) and a marriage contract (no. 15, c. 441).

## Source

All seven rest on one edition we could read in full: A. Cowley (ed.), *Aramaic Papyri of the Fifth Century B.C.* (Oxford,
1923), English translation, text from the Internet Archive scan (`aramaicpapyrioff00ahikuoft`; 1923, public domain). Each file cites its
number in that edition, and every item of «آنچه سند می‌گوید» carries the line numbers of Cowley's translation. The Persian is
our rendering of that translation; names are Persian spellings of his forms, numbers and units are as he gives them.

## Three layers, kept in separate fields (`src/data/qabaleh/files.ts`)

- `says` + `terms` + `right` + `scribe` + `witnesses`: the document, line by line.
- `editor`: what Cowley adds in his notes (dating, readings, other scholars' views). Shown in a box marked as his, not the document's.
- `ours`: the site's reading, always starting «خوانش ما», shown last.

## What is honest about the set

- The papyri are from the Aramaic-speaking garrison of Syene and Elephantine in Egypt, a province of the Achaemenid empire. They are not
  documents of people living in Iran. The list page and every file say so.
- Left out: a sale proper (nos. 5 and 13 are the nearest, a gift and a transfer for debt), a lease, a will and anything from Parthian,
  Sasanian or Islamic Iran. We did not have an edition or translation we could read in full and cite to the line. The page says
  what is missing instead of building from guesses.
- Several readings are doubtful in the edition itself (dates of nos. 14 and 15, some words); the files carry Cowley's «؟».
- The shared name of Ashor's father in no. 15 is unreadable in the scan text; the file takes «Zeho» from no. 20 and says so.

## For the owner's second look

- The Persian wording of terms in nos. 13 and 15 (long lists of goods and values).
- Whether a source limited to Elephantine papyri is enough for a «قباله‌خانه» that promised «across eras»: it is not; this is why the page says what is not there.

## Tests

`src/data/qabaleh/files.test.ts` (structure, layers, citation, coverage of kinds), `e2e/qabaleh.spec.ts`.
