# «هفت خاندان بزرگ ایران» (`/houses`)

A landing page and one page for each of seven great houses: Suren, Karen, Mihran, Ispahbudhan, Varaz, Spandiyadh, Zik. Persian only. The landing address is printed on the Instagram post of the same title, so it must not move.

## Where things are

- Data: `src/data/houses/` (`types.ts`, `catalog.ts`, `landing.ts`, `sources.ts`, `photos.ts`, `repository.ts`, one file per house in `content/`).
- Pages: `src/components/houses/`, routes `src/routes/houses/index.tsx` and `$slug.tsx`.
- Photos: `public/media/houses/*.webp`, credits in `public/media/houses/ATTRIBUTION.txt`.
- Tests: `src/data/houses/houses.test.ts`, `e2e/houses.spec.ts`.
- Steps for the admin's report: feature `houses`, road `open` (landing) → `house` (a house page, with its slug) → `read-end` (the end of that page came into view).

## Rules the pages keep

1. Layers are separate fields and are labelled on the page: `sections[].layer` is `evidence` («سند») or `legend` («افسانه و تبارنامه»); `view` is «نگاه ما»; `today` is the modern meaning; `gaps` is «آنچه نمی‌دانیم».
2. Every section, person and dated line names its sources by id. The test fails on a claim without a source.
3. `HouseSource.read` says whether the text itself was read for these pages. The source list shows it to the reader («خوانده‌ایم» / «از راه منبعی دیگر»).
4. No banner or device of these houses is attested. The line emblems are the site's own drawings and every large one is captioned «طرح سایت، نه نشان تاریخی». A photo of a place or of a later manuscript is captioned as such, never as a portrait or a badge of the house.
5. `evidence` (`strong`, `fair`, `thin`) is shown on every card and page. A house with a thin record gets a short page, not a padded one. `seatNote` decides the map: a full dot for a seat named in a record of the house's own time, a ring for a seat later writers report, no dot when the seat is unknown (Varaz).

## What was read, and what was not (2026-12-25)

Read directly:

- Encyclopaedia Iranica, from archived copies (the live site refused automated reading): HAFT (Shahbazi), KĀRIN (Pourshariati), BESṬĀM O BENDŌY (Shahbazi), BAHRĀM VI ČŌBĪN (Shahbazi), SPĀHBED (Gyselen), MEHR-NARSEH (Daryaee), GONDOPHARES (Bivar), ARSACIDS ii (Schippmann), QĀDESIYA (Lewental).
- Ancient authors in public-domain English translations: Plutarch, Crassus 21 and 31 to 33 (Perrin); Tacitus, Annals 6.42 (Jackson); Ammianus 24.2.4 (Rolfe); Herodotus 3.70 and 3.83 to 84 (Macaulay); the Behistun inscription §68 to 69 (Kent). Persian wording of these passages is the site's own rendering, kept short, and is said to be so above the source list.
- English Wikipedia pages of the seven houses, used only where nothing better was reachable, and named as such in the text.

Not read, cited through the works above and marked `read: false`: Pourshariati, *Decline and Fall of the Sasanian Empire* (2008); Gyselen, "The Great Families in the Sasanian Empire" (2008); Lukonin in *Cambridge History of Iran* 3(2); Christensen, *L'Iran sous les Sassanides*; Ṭabari; Dinavari; Movses Khorenatsi; Bivar; the Avesta passage on the boar; the ŠKZ edition (Huyse).

Not reached at all: the Iranica entries on Shapur II and on Rostam son of Farrokh-Hormozd.

## Gaps and disagreements worth knowing

- The lists of «seven» differ. Iranica's HAFT gives Surēn, Kāren, Zig, Mehrān, Spahbad, Spandiād and **Nahābad**, not Varaz. The landing shows four lists side by side and says which seven the site chose and why. Nahābad has no page: nothing beyond the name and seat was found.
- Varaz: named among the great houses of the third-century inscriptions (Gyselen, through Wikipedia). The "eastern Khorasan" seat that circulates online has no source that could be found, so the seat is given as unknown.
- Spandiyadh and Zik: no member of Spandiyadh is known by name; one officer named Zik is known. Both pages say so.
- Mehr-Narseh is often called a Suren online. The Iranica entry read here does not say so, and the Suren page does not claim it.
- Whether the houses' Arsacid or Kayanian descents are real is open: Lukonin (through Iranica) thought they may have been made up by the houses themselves. Those descents are in `legend` sections.

## Next, if wanted

- Read Pourshariati 2008 and Gyselen 2008 and turn their `read` to true, tightening the passages that lean on Wikipedia.
- An English mirror.
- Pages for Achaemenid houses (the six of Behistun) if sources allow more than a paragraph each.
