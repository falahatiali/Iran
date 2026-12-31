# «عروسی در هفت اقلیم» (`/weddings`, `/weddings/<region>`)

Wedding customs by region and stage (خواستگاری … پاگشا), each with a **source label** and a locator.

- Data: `src/data/weddings/weddings.ts`. Three Encyclopaedia Iranica articles (ʿARŪSĪ, Betteridge 1986; GILĀN xiii, Bromberger 2010; KHORASAN xxvii, Saghiri). Customs are paraphrased in our words; where Iranica cites an older author the custom says «به نقل از» and gives that author's page as Iranica prints it. No quotes, no photos.
- Seven regions: Shiraz, Isfahan (Chardin, 17th c.), Kurdistan (Kalhor), Khorasan, Gilan and Talesh, Baluchistan (one sentence in the source), Owrazan (a village, via Āl-e Aḥmad). Each region's `scope` says exactly how far its source reaches.
- Labels: «منبع مکتوب» (book or encyclopedia with locator), «گزارش وب» (named site, URL, day seen; worded «به گزارش …»), «دیده‌شده در فیلم یا شبکه‌های اجتماعی» (weakest, never stated as fact). **Only written sources are used today**; `sourceProblem()` already demands a link and a day-seen for the other two, and a unit test fails if a custom rests on them without that.
- Gaps are written on the page (Turkmen, Bakhtiari, Lur, Qashqai, Azerbaijan, Yazd, Kerman … not yet) and in the comparison («در منبع‌ها نیامده», not «رسمی نبود»).
- Photographs: none. A photo may be added only from Wikimedia Commons with a clearly free licence, credit and licence shown, stored locally and light. The Iranica Khorasan article carries one CC BY 4.0 photo (esfand burning at a wedding, Kurmanji village, North Khorasan); we link the article and do not copy it.
- The ornaments (mirror between two candlesticks; seven tiles) are our own drawings and decorative only; the page says the tiles do not represent any region's textile.
- Model: `src/lib/weddings/model.ts` (by stage, compare, `dataProblems()`); tests `model.test.ts`; e2e `e2e/weddings.spec.ts`.
- Adding a region or source: add the source with its URL, add customs with `src` and `where`, run `npx tsx --test src/lib/weddings/model.test.ts`.
