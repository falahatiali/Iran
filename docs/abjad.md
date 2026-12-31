# «ابجدیار» (`/abjad?t=…&y=…`)

The abjad (ḥesāb-e jommal) value of a name, word or line, letter by letter, and a chronogram check against a year.

- Source: Encyclopaedia Iranica, ABJAD (G. Krotkoff, vol. I, fasc. 2, 1982). The table is built from the order of the mnemonic «ابجد هوز حطی کلمن سعفص قرشت ثخذ ضظغ» (1–9, 10–90, 100–1000); `model.test.ts` checks the three examples Iranica works out itself (ایظغ = 1911, بلق = 132, «فوت اکبر شه» = 1014).
- Iranica says پ چ ژ گ have no value; we follow it. Our own conventions (آ = one alef, hamza and vowel signs skipped, ئ as ی, ؤ as و) are listed on the page as conventions, not as Iranica's rulings.
- Not built: «same value» verses from the poetry corpus (needs a corpus index; left for later).
- Model `src/lib/abjad/model.ts`; e2e `e2e/abjad.spec.ts`. Nothing is stored; the text and year travel in the link.
