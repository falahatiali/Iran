# «نام تو در تاریخ» (/name)

A reader types a name; the site shows its sourced meaning, its roots, the attested ancient form, its place in the
Shahnameh, the people of the site who bore it, and cards to share. No account, nothing stored.

## Data (`src/data/names/`)

- `names.json` is **generated**: `npx tsx scripts/names.ts` (by hand, never in the build; `NAMES_REFRESH=1` re-reads the
  network, otherwise `node_modules/.cache/iiraan-names` is used). Commit the result.
- `curation.ts` is the hand-made half: the list of names, a short Persian rendering of each source gloss (`m`) and the
  source's own words it renders (`b`). `build.ts` keeps a meaning only if those words really occur in a source text, a
  cuneiform form only if Wiktionary has an Old Persian main entry for it, a Pahlavi form only if a source writes it.
  Anything unsourced is dropped and listed with its reason in `dropped.json` (also `EXCLUDED` in `curation.ts`).
- Sources: English Wiktionary and English Wikipedia (CC BY-SA 4.0), Wiktionary's Old Persian entries (cuneiform),
  Iranica for one Pahlavi spelling, Ganjoor for the Shahnameh (verbatim couplets in `text/shahnameh-verses.json`;
  Ganjoor's long part titles are not shown because some are machine-written).
- Only Iranian names: a name whose source gives a non-Iranian root (Arabic, Hebrew, Greek …) is left out. Names that
  came through Middle Persian from a foreign source (نیلوفر، نرگس …) are in, with a note.
- No AI-written text and no letter-by-letter rendering of names in ancient scripts appear on the site.

## Pages and cards

- `/name`: search with suggestions; `?q=` (noindex) answers a name we do not hold with the nearest names and the people
  who bore it, never an error. `/name/<slug>`: one name, prerendered and in the sitemap for every dataset name.
- Cards are drawn by `scripts/og.ts` (`src/lib/og/nameCard.ts`): `/og/name/<slug>.jpg` 1200×630 (og:image) and the
  three shareable sizes `/og/name-story|name-post|name-wide/<slug>.jpg` (1080×1920, 1080×1350, 1200×675).
- The share buttons fetch the image themselves (Web Share with the file, «ذخیرهٔ تصویر»); the page holds **no link to a
  card file**, because the prerender crawler follows links and would overwrite the JPEG with text. The shared link is the
  name's own page with `utm_source=name_share`.
- Fonts: Noto Sans Old Persian and Noto Sans Inscriptional Pahlavi (OFL), see `public/media/ATTRIBUTION.txt`.
