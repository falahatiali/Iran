# Improvement log

A running record of substantial product and research work. Older infrastructure notes live in git history.

## 2026-12-12 — Home page: one hero for every reader, and the caravan's camp at a caravanserai

**Directive:** owner. The same hero for a returning or signed-in reader as for a first-time one; the caravan feature rebuilt around the caravanserai, where travellers rested: graphic, light, exact, with fine motion; never force an account, keep the journey in the browser and say so.

**Done in this pass**

- The hero (`Hero.tsx`) is rendered for everyone. For a returning traveller only its first button changes («سفرت را ادامه بده», to «امروز در کاروان» under the hero).
- «امروز در کاروان» is now a camp at night (`ReturningView.tsx`, `CampScene.tsx`, `Caravanserai.tsx`, `Camel.tsx`, `caravan.css`): a caravanserai drawn after the Safavid roadside inns (long wall, pointed-arch niches, round corner towers, a tall gate with its deep arch and a low dome behind it), the fire standing in the gate, stars, a crescent and dunes. On each visit the caravan walks in once and passes out of sight at the gate. All of it is inline SVG and CSS: no image, no library.
- The آتشدان is redrawn as a stepped stone fire-holder (three steps below, three above) with a flame of three tongues and rising embers; the six sizes and the dimmed state are unchanged.
- A step forward is shown: the camp remembers how many stops of the path the reader had reached (`camp` in the caravan key, `settle()` in `lib/home/caravan.ts`). A stop further than last time is announced once on the plaque («به کاروانسرای تازه رسیدی»), and the niches are lit one after another; otherwise the plaque says where the caravan rests («اتراق در منزل ۳ از ۹»). A niche is lit for each part of the path walked.
- The reader's last seven days as seven lamps, and how many days until the flame grows a size (`lastDays`, `daysToNextFlame` in `lib/home/fire.ts`).
- «راه تو» replaces the continue card and the row of seals: one wide board with the next stop named large, the progress, the button, and the path drawn stop by stop (an eight-point seal on each stop read, a line that is gold as far as the reader has come, a camel waiting at the next stop). On a phone the row scrolls sideways to the next stop without moving the page.
- The other two cards became two rooms (حجره) of the caravanserai, each under a pointed arch with a hanging lamp: «چیستان امروز» is now an invitation (the first clue, cut to three lines, and one door to `/chistan`), no longer the riddle answered in place, so the event `chistan_answer` is gone; and «تازه از آخرین بازدید تو».
- A stop of the path earns its seal once the reader is half-way down its page (the reading log's own `READ_PCT`), not on a tap; a page the log does not follow (a list, a map) counts once opened from the home page.
- The journey goes with the account. Table `caravan_journeys` (migration `c0008_caravan`, additive): one small document per reader. On sign-in the browser sends its journey and takes back the merged one (`mergeCaravan`: days of the fire and stops joined, the earlier start, the path chosen later, the furthest camp); changes while signed in follow a few seconds later; sign-out clears the browser's copy. A reader without an account never calls the server (`components/home/caravanSync.ts`, `server/home/caravanService.ts`, `server/caravanApi.ts`).
- The first stop ends at a caravanserai too (the same scene, small, with its plaque); at the end of a path the next path is chosen on the board, and it begins at its own first stop.
- A plain line says where the journey is kept: in this browser, no account needed; signing in is offered, never required.
- Motion: transform and opacity only. The entrance plays once, when the camp is first seen (`useInView.ts`); loops rest while the camp is off screen; everything is still under reduced motion.

**Checks**

- Unit: the next flame, the week at the camp, settling at a caravanserai, the half-way rule, merging two journeys, the sync service on both storage drivers, the storage contract. e2e: the plaque and a first arrival, the week's lamps, a step forward announced once, the end of a path, the riddle's invitation, the journey into the account and back with two browsers, nothing sent without an account.

**Open**

- The privacy page does not yet say that an account also keeps the caravan journey (owner's decision).
- The road («راه شاهی») still counts a station once its page was opened, not half read.

## 2026-12-11 — CI/CD: the post-deploy crawler leaves Cloudflare's own links alone

**Directive:** owner (the first deploy of the new footer ended red). The deploy itself had finished and the site was healthy: 141 of 142 routes answered, and the one failure was `/cdn-cgi/l/email-protection` → 404. That path is not the app's. Cloudflare's email obfuscation rewrites the footer's `mailto:` into it on the live site, and the crawler followed it like a page.

- The crawler now skips `/cdn-cgi/` paths (`.github/workflows/ci.yml`, one filter). Nothing else in the pipeline changed.
- Checked: the filter against the failing list (the `/cdn-cgi/` line goes, every app route stays); `actionlint` clean.
- The owner's alternative, not taken here: turn off Email Address Obfuscation in Cloudflare, which leaves the plain `mailto:` in the page.

## 2026-12-11 — Footer: contact by email instead of the open-source note

**Directive:** owner. The footer no longer says the project is open source and no longer links to the GitHub repository; readers are invited to write to `hi@iiraan.com`.

**Done in this pass**

- Site footer (`src/components/Layout.tsx`): the open-source sentence and the repository link are replaced by a short invitation and a `mailto:` link, in Persian and in the (switched-off) English text. The first line of the footer is unchanged.
- Home page footer: «تماس» now opens a letter to the same address instead of the repository's issue list.
- Test: `e2e/menu.spec.ts` checks both footers (the address, no «متن‌باز», no GitHub link).

**Left for the owner's decision:** other pages still mention the repository: `/start` («این سایت متن‌باز است»), the city, city-index and province pages (links for sending sources), the about and Cyrus Cylinder pages (link to the project charter), and the footer's licence line («متن تحت مجوز MIT»).

## 2026-12-11 — Achaemenid pages, first of all Cyrus: the life told plainly

**Directive:** owner. Texts that a ten-year-old and a ninety-year-old can both read, short yet complete and exact; the site's own analysis through property and liberty as a separate layer; pages in the spirit of the new home page. Cyrus first, as the model for the other Achaemenid kings.

**Done in this pass**

- `/king/cyrus-ii` now opens, right after the key facts, with «داستان کوروش، ساده و کوتاه»: nine short chapters (Anshan, the end of Media, Sardis, the east, Babylon, the Cylinder, wife and children, death, the tomb) in plain Persian, each with its sources. It adds no fact of its own: every sentence rests on a source the dossier cites; Greek accounts carry the teller's name and the childhood tale is called legend. Data in `src/data/cyrus/story.ts`, shown by `src/components/featured/KingStory.tsx` on a leaf with the home page's dashed road and tilework band (`story.css`, no script, no image).
- «کوروش از عینک مالکیت و آزادی»: the site's reading in its own lapis frame under the label «برداشت ما», after the story and apart from it. It argues from the wording of the sources (peaceful entry, people sent home, gifts in place of fixed tribute), says plainly that this is not yet a right of property in today's sense, and does not hide the booty of Ecbatana and Opis.
- New, sourced: Cyrus' wife Cassandane and his children (Herodotus 2.1, 3.2, 3.88; Dandamayev's Iranica entries «Cyrus iii» and «Cassandane»; the Nabonidus Chronicle iii.23 for the public mourning of 21 to 26 March 538 BCE, with the identification marked as probable). Two key facts and a dossier section `family` were added.
- More exact: the month of Cyrus' death is no longer given as settled. The Kish tablet of 4 December 530 is Dandamayev's argument for the end of the year; Parker and Dubberstein's July or August is named beside it.
- Plainer words in the dossier, same facts: «کتیبهٔ بنایی», «طرح‌وار», «دست‌نشانده», «استنباط», «ساتراپی», «لچکی» and «مسح‌شده» are replaced or explained where they stand. The short biography line of Cyrus in the rulers list was rewritten, and the link «صفحهٔ پرچم» now reads «صفحهٔ ویژه».
- `FeaturedKing` gained two optional fields, `story` and `lens`, so every other king can receive the same treatment; kings without them are unchanged.

**Tests.** Unit: story and lens cite only the king's own sources in both languages; the Cyrus story stays short, names its tellers, keeps Opis and the twentieth-century label; the family section's dates and its «قطعی نیست». E2E (`e2e/king-story.spec.ts`): nine sourced chapters before the timeline and the dossier, the reading under its label, the door to the dossier, no sideways scroll on a phone, and a king without a story unchanged.

**Left for later:** the same treatment for the Achaemenid dynasty page and the other Achaemenid kings (Cambyses II and Bardiya still have one sentence each); the English texts of the changed Persian passages were updated only where a fact changed.

## 2026-12-11 — CI/CD: a faster pipeline, same gates

**Directive:** owner. A run to production took about half an hour (end-to-end about 11 minutes, each build 6 to 7); make it much faster without loosening anything that guards a deploy.

**Where the time went** (measured on a 4-core machine; the hosted runners are slower)

- The og cards: `scripts/og.ts` drew all 3,129 cards on every build (100 s here), and one run built three times: in `check`, in `e2e`, and again inside the Docker image.
- End-to-end: 330 tests against one server took 10 minutes with 2 workers and still 8 with 4, because the single Node server is the limit, not the browsers.
- The jobs ran in a chain: checks and e2e, then the image, then the deploy.

**Done in this pass** (`.github/workflows/ci.yml` only; no application code, Dockerfile, deploy script or server setting changed)

- The drawn cards are carried between runs (`actions/cache` on `public/og`). The script already skips a card whose manifest digest is unchanged, so a build redraws only what changed: 100 s became 3 s here. The cache key follows the card-drawing code, so a change there redraws everything. The Docker build gets the same cards through its build context.
- End-to-end runs on four machines (`--shard=n/4`), each with its own build and server: one shard took 2 min 43 s here against 10 min for the whole suite. Traces of failed tests are kept as an artifact for 7 days.
- `check` is split into `check` (lint, Persian style, types, db smoke, unit tests, sitemap fail-closed) and `build` (build and the prerender checks), which run side by side.
- The image is built while the checks run, under a `candidate-<sha>` tag that no deploy path accepts (the manual deploy takes only `latest` or a bare sha). A new `promote` job gives it the `<sha>` and `latest` tags only after `check`, `build`, every e2e shard and the deployment dry-run are green; `deploy` waits for `promote`. The deployed bytes are the ones the dry-run tested.
- The deployment dry-run now gates the deploy. Before, it ran beside the deploy and could not stop it.
- Trivy moved to its own report-only job, so it no longer sits between the image and the deploy; its table now reaches the run summary (the file it was read from was never written).
- Docker layer cache `mode=min`: the build stage changes with every commit, so exporting its large layers each run was time spent for nothing.
- A newer push to a feature branch or pull request cancels the run it replaces. Runs on `main` are never cancelled.

**Checked:** `actionlint` clean; lint, Persian style, types, db smoke, unit tests, build, the prerender checks and the full e2e suite pass on this commit; one shard run with the exact CI command; the og script with a warm cache.

**Not verified:** the timings on GitHub's own runners, the image, promote and deploy jobs (they run only on `main`), and the first run, which starts with an empty card cache and is therefore not yet fast. Expected from the second run on: about 6 to 7 minutes to a green feature branch and about 10 to a finished deploy.

**Left as it is, on purpose:** `deploy/deploy.sh` and its waits (about 20 s of zero-downtime safety), the post-deploy crawler (it runs after the site is already live), the Dockerfile (the image still builds itself from source), and the Playwright browser download (caching it would save seconds and cost 300 MB of cache).

## 2026-12-11 — Home page: «راه شاهی», the road of every dynasty

**Directive:** owner. A home page that holds a first-time reader, always shows the next step, never loses them, and brings them back; a look rooted in Iran's own material, not generic ornament; light and fast; works fully without an account, and a signed-in reader's path follows them.

**Done in this pass**

- Hero: the gift-bearers of the Apadana stairs (the site's own Persepolis photo, shown in grey tones under a lapis overlay, credited on the hero), inside the gilded double rule of a manuscript page, with the Old Persian line of CMa («من کوروش شاه، هخامنشی», already cited in the Cyrus dossier) and the live counts as one strip. New files `public/media/home/apadana-{720,1200}.{avif,webp}` (20 KB on a phone), listed in `ATTRIBUTION.txt`.
- «راه شاهی» (`src/components/home/Road.tsx`, `road.css`, `src/lib/home/road.ts`): every dynasty of the site once, in the order of time, on one road in five eras. Fifteen great stations (number, years, the opening sentence of the dynasty's own summary, capital, ruler count, up to three dossiers, one door); the 32 smaller dynasties are named between them as «میان‌راه». On wide screens the road runs down the middle, stations alternate sides and each faces its own name in nastaliq. No sentence was written for the road: each line is cut from the summary already on the dynasty's page (`firstSentence`, tested).
- The road remembers. It reads the existing reading log (`iiraan-progress:reading`): a station is sealed once its page or one of its rulers' dossiers was read, the next great station is marked «منزل بعدی تو», and the guide above the road says how far the reader has come and where to go next. A first-time reader is sent to the Achaemenid station. Signed-in readers need nothing new: the account already syncs the reading log (`reading_progress`, `components/account/sync.ts`), so their road continues on any device; the guide says so and links to sign-in otherwise.
- After the first stop's question the reader is no longer left at a disabled «منزل بعدی» button: the caravan's next stop still opens tomorrow, and the button now leads to the road.
- «عینک ما»: the site's lens said once and plainly (a question about the safety of people's home, land and earnings; the three layers kept apart), with doors to `/property` and `/cylinder`.
- Below: today's leaf with the turning points and the daily doors, the other rooms of the site, the journeys. The dossier mosaic and the photo rows (a dozen hot-linked Commons images) were removed.

**Weight.** The gateway commits of earlier the same day (not yet pushed) had put the site's data modules into the home route's browser chunk: 2.6 MB of script, about 800 KB compressed. The builder now lives in `src/server/home/buildGateway.ts` and is loaded inside the server function's handler; a test keeps `homeApi.ts` free of other imports. The home route chunk is 32 KB (11 KB compressed); all script and style of the page together about 233 KB compressed, of which the shared entry bundle is 178 KB.

**Left for later:** a photo for each great station (each dynasty gets one as its pages are rewritten, the Achaemenids first); the shared entry bundle (178 KB compressed) and the cookie banner's size on phones are site-wide and were not touched (the banner waits for the owner's decision on analytics consent).

## 2026-12-10 — «زادگاه من»: Borazjan, dug layer by layer

**Directive:** owner (the «شهر من» spec). A city page read as an excavation from today's street down to the oldest layer, with Borazjan first, and share posters for story, post and X.

**Done in this pass**

- Data model `src/data/cities/` (one file per city; finds with period, type, summary, sources, verified; open questions; poster lines that point at a find). Borazjan: 16 finds from Encyclopaedia Iranica, the excavation literature (Sarfaraz via Zehbari 2020, Yaghmaie 2019, the Parseh geophysics paper, Matin 2020), RICHT via IRNA, UNESCO and Wikidata; 4 open questions (Tamukkan, Charkhab's purpose and date, the unexcavated nine tenths of Sang-e Siah, the undated town near Shahzadeh Ebrahim).
- `/city`, `/city/<slug>` (depth gauge, finds that open with their sources, silent layers, open questions) and `/city/<slug>/poster/<story|post|x>` (noindex landing). Province pages link to their cities.
- Posters drawn at build time by `scripts/og.ts` (`src/lib/city/poster.ts`): 1080×1920, 1080×1350, 1200×675 and the 1200×630 link preview. The reader's optional name is drawn on their device only; links carry the city and size, never the name.

**Left out (no source we could open):** a Seleucid «تل خندق» (tourism site only), the year Borazjan became a city (uncited infobox), anything for the Safavid, early Islamic and prehistoric layers.

## 2026-10-30 — The late Achaemenids, Artaxerxes I to Bessus

**Directive:** owner. Present every king after Artaxerxes I to the end of the Achaemenids, in order and with their data, each on its canonical `/king/<slug>` page (+ `/en`).

**Done in this pass**

- Shared module `src/data/late-achaemenid/` (`common.ts`: one bibliography, places, Commons photos with licences read from the Commons API, event helpers; `late.test.ts`: order, bilingual three layers, certainty notes, photo licences, cited quotes).
- Compact featured pages: `xerxes-ii`, `sogdianus` (Ctesias flagged as almost the only source; Babylonian documents go straight from Artaxerxes I to Darius II), `artaxerxes-iv` (Arses; Bagoas; Xanthos trilingual stele, flagged), and a new ruler `artaxerxes-v` (Bessus, claimant 330–329, flagged).
- Full dossier `darius-ii` (Nothos): Parysatis, the Murašû archive, the revolts, the treaties with Sparta (Thucydides 8.18, 8.58 quoted from Crawley), Cyrus the Younger in Sardis, Elephantine and the loss of Egypt; animated map of the Ionian War 412–404 (`public/media/darius-ii/`).
- Full dossier `artaxerxes-ii` (Mnemon, epithet per Plutarch and Hesychius via Iranica): Cunaxa and the Ten Thousand (Anabasis 1.1.1, 1.8.26, 4.7.24 quoted from Dakyns), Cnidus and the King’s Peace (Hellenica 5.1.31 verbatim), Egypt, the Satraps’ Revolt, the court, and the A2Sa/A2Ha building texts naming Anahita and Mithra; animated map of the Anabasis route 401–400 (`public/media/artaxerxes-ii/`).
- Full dossier `artaxerxes-iii` (Ochus): the mercenary decree and Artabazus, Tennes and the burning of Sidon, the reconquest of Egypt (temple records sold back, Diodorus 16.51), Philip and Perinthus (Arrian 2.14.4–5 quoted from Chinnock, flagged as a literary letter), the Persepolis palace, Bagoas; animated map 358–340 (`public/media/artaxerxes-iii/`).

**Disputed points flagged:** the reigns of Xerxes II and Sogdianus (Ctesias 45 days / 6½ months vs Diodorus 1 year / 7 months; unknown to Babylon); whether the Xanthos “Artaxerxes” is Arses or Artaxerxes III; Bagoas' role in the poisonings; where Bessus was executed; for Darius II: the Ctesias-only accession story and Arsites' revolt, the date of Pissuthnes' revolt (c. 422 vs 415–413), the reconstructed Elephantine Passover letter, the lost “treaty of Boeotius”, and Tissaphernes' motives (Thucydides commits to none); for Artaxerxes II: the coronation plot and Stateira's poisoning (Ctesias/Plutarch only), who killed Cyrus at Cunaxa, the undated Cadusian campaign, the location of Mount Theches, and whether the Satraps' Revolt was one movement; for Artaxerxes III: the date of the Egyptian reconquest (Iranica 346/345–343, often 343/342, Diodorus under 351/350), the scale of Sidon's destruction, Aelian's hostile Apis story, the authenticity of Alexander's letter, and the poisoning by Bagoas; for Darius III: his origin, the pretenders in Egypt and Babylon, the peace letters (Badian: likely fictitious), the site of the Persian Gates, the motive for burning Persepolis, the account of his last days, army sizes, when he fled at Gaugamela, and whether the Mosaic shows Issus or Gaugamela.

**Next:** Shutruk-Nakhunte.

## 2026-10-30 — Xerxes' murder, Artaxerxes I Longhand, and royal epithets

**Directive:** owner. Explain how Xerxes was killed and what came before and after; give Artaxerxes I (“Longhand”) a full dossier; add the kings' epithets and titles where a source names them.

**Done in this pass**

- Xerxes: new dossier section `death` (the late court, Artabanus the hazarapat, four versions: Ctesias via Photius, Diodorus 11.69, Justin 3.1, Aristotle *Politics* 1311b; Artabanus' fall; Bactria; the date from BM 32234, c. 4–8 August 465, after Stolper 1988). Life map gained `crown-prince`, `artabanus-fall` and `bactria`; `murder` is now flagged disputed (the tablet says “his son”, the Greeks say Artabanus; Aspamitres vs Mithridates). Sources added: Justin, Aristotle, Manetho fr. 70, BM 32234, Stolper 1988.
- `/king/artaxerxes-i` and `/en/king/artaxerxes-i` are featured dossiers: a 14-step life map (accession 465 to death 424/423), an 11-step western campaign map (`reign`: Inaros, the Athenian fleet, Papremis, the White Wall, Spartan bribe, Megabyzus, Prosopitis, Mendes, Cimon at Cyprus, Callias, Samos) with fleet tracks, eleven three-layer sections (life, name and titles, accession, Egypt, the Callias peace, the court, Themistocles' three cities, Ezra and Nehemiah, the Murašû archive, buildings and A1Pa, the succession), seven Commons photos and a synthesis. Verbatim quotes only from A1Pa (Lecoq via Livius), Thucydides (Hobbes), Diodorus (Oldfather), Plutarch (Perrin) and Nehemiah (KJV).
- Clip rendered with `scripts/render-campaign-clip.py … --section reign` to `public/media/artaxerxes-i/reign-{fa,en}.{gif,mp4,webm,png}`; the PNG is the og:image.
- Epithets: `src/data/epithets.ts` keyed by ruler id (Persian form, original form and language, meaning, kind = official title / later byname / patronymic, source). Shown on king page headers (fa and en, `Epithets` component), as chips on dynasty ruler cards, and in search (hay and subtitle), so “درازدست” or “Longimanus” finds Artaxerxes I. Filled for Cyrus II, Darius I, Xerxes I, Artaxerxes I, Darius II, Artaxerxes II, Ardashir I, Shapur II, Bahram V, Khosrow I and Khosrow II. Tests in `src/data/epithets.test.ts`.
- Disputed and flagged: who killed Xerxes; whether Artabanus reigned; the Bactrian leader; the Egyptian war's dates and ship numbers; the Peace of Callias; Megabyzus' revolt (Ctesias only); Ezra's date (Artaxerxes I or II); the Murašû family label on the Nippur replica; the tomb attribution; the reign length (40/41/42); the meaning of Longimanus.

**Not filled (no source opened yet):** Mithridates II “the Great” and the Parthian “king of kings”; the meaning of Parvēz.

**Next:** Shutruk-Nakhunte.

## 2026-10-30 — Xerxes I: life, the Greek war, battle diagrams and a GIF clip

**Directive:** owner. Focus on Xerxes: everything known, his life in order, the Greek war in full, shown as an animation from beginning to end.

**Done in this pass**

- `/king/xerxes-i` and `/en/king/xerxes-i` became featured dossiers. The life map has 12 dated, sourced steps, from his birth c. 518 to his murder in 465.
- New zoomed campaign map, 15 steps from the Ionian revolt to the aftermath of 479. It shows the army route and a dashed blue fleet track, and labels every step secure, probable or disputed. `CampaignMap` gained the `view`, `places`, `stamp` and `fleet` options, plus the `window.__FK_STEP_MS` capture hook.
- Schematic `BattleDiagram` component with phase-by-phase Thermopylae (3 phases) and Salamis (4 phases) diagrams. Each phase cites Herodotus book.chapter and flags debated deployments (Tuplin).
- Clip rendered from the real page by `scripts/render-campaign-clip.py` (headless Chrome + ffmpeg) to `public/media/xerxes/war-{fa,en}.{gif,mp4,webm,png}`. The GIF is under 3 MB; the PNG is the og:image. `seo()` now takes `image`.
- Ten dossier sections keep the three layers separate: life, the revolts and the Esagila myth (Kuhrt & Sherwin-White 1987; Waerzeggers 2003/4), the war, army size (Herodotus' 1.7M / 5,283,220 given as his claim; modern estimates kept separate), economy and tribute, markets and the post, religion and XPh, law, freedoms, and reception (Aeschylus, Herodotus, Ctesias flagged unreliable, Esther, *300*).
- Ten Commons photos, with licences checked via the API.

**Next:** Shutruk-Nakhunte.

## 2026-10-29 — Cylinder: full text, real 3D, property/liberty reading

**Directive:** owner. Remove every named living commentator from the product; keep the liberty/property frame. Argue from the Cylinder’s wording that it recognizes individual property and liberty. Replace the blank reconstruction with a licensed model of the actual object. Print the complete open text.

**Done in this pass**

- Site-wide purge of the previously named commentator (pages, seed, bibliography, tests, philosophy addendum). Frame remains unattributed.
- Parallel reader on `/cylinder` and `/en/cylinder`: Rogers 1912 Akkadian transliteration + English (public domain, fragment A, lines 1–36), site Persian rendering of that English, Yale join 37–45 marked empty. Property/liberty lines highlighted and anchored.
- Interpretation rewritten passage-by-passage from lines 8, 22–26, 30–34 (yoke, peaceful entry, houses, return, cults). Historical quotation stays a separate layer.
- 3D: Sketchfab photogrammetry of BM 90920 by artfletch, **CC BY 4.0** (159 photos, Reality Capture). Not an official museum scan. Photo fallback: Daderot CC0 + Mike Peel / Prioryman CC BY-SA 4.0.

## 2026-10-29 — Public origin must be the real site URL

**Bug:** production canonical, `og:url`, all sitemap `<loc>` entries, and the robots `Sitemap` line pointed at `https://iran-history.example`.

**Done in this pass**

- Site origin comes from `VITE_SITE_URL` / `APP_DOMAIN` (GitHub `PRODUCTION_URL` / `APP_DOMAIN`, default `https://iiraan.com`). Production and sitemap generation fail if that value is missing, `http://`, or a placeholder.
- Docker image build takes the same values as `ARG`s. CI and post-deploy crawls fail if any canonical or sitemap URL is not the configured origin.

## 2026-10-28 — Foundational philosophy and Cyrus Cylinder first release

**Directive:** [FOUNDATIONAL_PHILOSOPHY.md](./FOUNDATIONAL_PHILOSOPHY.md) committed verbatim as a permanent project principle.

**Done in this pass**

- Linked the directive from README, ROADMAP, AGENTS.md, and `.cursor/rules`.
- Mapped section 8 implementation priorities into ROADMAP.
- Opened a verified research log and bibliography (British Museum BM 90920, Encyclopaedia Iranica *Cyrus iv*, Finkel 2013 as catalogued edition, CAIS as one version among several, Persepolis archives). Recorded inaccessible items instead of filling gaps.
- Added a typed research content model (artifact, source text, fragment, edition, translation, passage, annotation, citation, claim with evidence layer, interpretation, media asset, review, revision) with SQL migrations, seed, repository access, and tests.
- Shipped the Cyrus Cylinder flagship in Persian (primary, RTL) and English, structured to section 4.5, with labeled evidence layers.
- Passage-level public-domain text only where the license is verified (Rogers 1912, fragment A). Other editions are summarized with links.
- Authentic Wikimedia Commons photography with recorded license and provenance. Procedural clay-cylinder 3D viewer labeled as an artistic reconstruction (no invented cuneiform); asset search documented in the research log.

See [RESEARCH_LOG.md](./RESEARCH_LOG.md) for source-by-source claims.

## 2026-10-29 — Persepolis archives (second research track) and ration explorer

**Directive:** continue [FOUNDATIONAL_PHILOSOPHY.md](./FOUNDATIONAL_PHILOSOPHY.md) §8 and open the Achaemenid economy track with sourced claims only.

**Done in this pass**

- Opened Hallock 1969 (OIP 92) introduction and table of contents from the ISAC PDF; Cameron 1948 at catalog level; Iranica Fortification / Treasury / Significance / Taxation / Economy articles. Conflicting counts (30,000 vs 20–25k; 458 vs 457; BAR/QA vs litres) are logged, not flattened. Unverified figures (16,000 kurtaš, 530 karša, 3,000 bar, *pašap*, Herodotus talents as a tablet sum) stayed out.
- Seeded two artifacts (`persepolis-fortification`, `persepolis-treasury`) into the existing research model with citation-backed claims on all three evidence layers. Philosophical claims are labelled interpretation and not attributed to the Achaemenids.
- Shipped `/archives` and `/en/archives` with an interactive ration explorer of Hallock’s A–W categories (published counts from PF ranges; only intro-verified ration facts). Each datum links to a citation; Chicago + Persian “cite this”; per-category and per-Cylinder-passage shareable hashes.
- Linked from the Cylinder page, Achaemenid dynasty page, about/sources, header/footer, home, search, sitemap, and OG/hreflang. Added a few Cylinder passage annotations from Iranica *Cyrus iv*.
- Ideas file opened at [IDEAS.md](./IDEAS.md). ROADMAP §8.9 marked in progress.

See [RESEARCH_LOG.md](./RESEARCH_LOG.md) §13 for the source table.

## 2026-10-30 — King-by-king program: Untash-Napirisha (first king in site order)

**Directive:** give every ruler, in site order, a featured dossier to the Darius standard: animated deeds map with certainty flags, three separate layers per section, licensed Commons photos, and verbatim quotes only from published translations.

**Done in this pass**

- Untash-Napirisha (Elam, Igihalkid dynasty) is the first ruler of the first dynasty. He is historical, not legendary.
- Moved his dates to c. 1340–1300 BCE (the Burnaburiash synchronism; Wiley *EAH* and Iranica *Ziggurat*). The lower chronology, c. 1275–1240 BCE (Carter 1992, UNESCO), is noted on the page. The ziggurat timeline event moved to c. 1320 BCE.
- `src/data/untash/`: 10 mapped events, 8 dossier sections and a synthesis, 15 sources, and 6 Commons photos with licences checked through the Commons API.
- `FeaturedKing.photos` and `DossierSection.photos` are generic now, so the next dossiers can carry galleries.
- The only verbatim quote is the Napir-Asu statue curse, in F. Tallon's translation (Harper, Aruz and Tallon 1992, cat. 83).
- Flagged as disputed: the Immeriya statue (a campaign, or homage to Burnaburiash; Vallat 1999, Durand 2000) and the highland-gods "policy" (Miroschedji). Abandonment of the site: Carter (c. 1000 BCE) versus UNESCO (Ashurbanipal, c. 640 BCE).
- No texts on markets, wages or ordinary people survive from the reign, and the page says so.

**Next king:** Shutruk-Nakhunte (Elam), covering the Babylonian campaign and the Hammurabi stele and Naram-Sin stele brought to Susa.

## 2026-10-30 — Darius III: Ariobarzanes and the Persian Gates; Shutruk-Nakhunte dossier

**Done in this pass**

- Darius III: new section on Ariobarzanes and the Persian Gates, a five-phase animated battle diagram (GIF/MP4/WebM, fa and en) and two map steps (repulse; the turning path). Disputes flagged: army size, the site (Stein 1940 vs Speck 2002), Ariobarzanes' end (Arrian vs Curtius), the guide.
- New «روایت مردمی» box type (`DossierSection.folk`), marked as not historical. Youtab, his "sister", appears in no ancient source; the earliest place we found her is Farrokh 2007 (no source given). A link to Iotapa of Atropatene (Cassius Dio 51.16) is offered only as a guess.
- `src/data/shutruk/`: Shutruk-Nakhunte featured page with 8 life events, a 6-step animated 1158 BCE raid map (fa/en clip), 7 dossier sections, 11 sources (Vallat/Iranica, Potts 1999, König 1965, Van De Mieroop 2015, Van Dijk 1986, Vallat 1985, Scheil 1902, Roth), 5 Commons photos with API-checked licences, and four official titles in the epithet index.
- Only verbatim quote: his Elamite inscription on the Naram-Sin stele, in Van De Mieroop's translation.
- Flagged: reign dates (1184–1155 vs Vallat's 1210–1100 dynasty), the Kassite marriage, the Berlin letter's author, the Code's erased columns (Scheil's guess), the Code's origin (Roth: Sippar), Manishtushu statues (Akkad vs Eshnunna), Hutelutush's mother (Vallat 1985), Kutir-Nakhunte II vs III.
- Left out as unverified: the Meli-Shipak kudurru as his booty, the Marduk statue, and any nickname.

**Next king:** Shilhak-Inshushinak.

## 2026-10-30 — Parthians, batch 1: Arsaces I to Mithridates II

**Done in this pass**

- `src/data/arsacid/`: shared Parthian coordinates, sources (Justin/Watson, Strabo/Hamilton & Falconer, Plutarch/Dryden-Clough, Shiji/Watson, Isidore/Schoff, Nisa ostraca, Babylonian diaries, Iranica "Arsacids ii", Assar 2006, Olbrycht, Dąbrowa, Sellwood, Curtis, Badian and others) and CNG coin photos with checked licences.
- Short pages: Arsaces I, Arsaces II, Phriapatius, Phraates I, Phraates II, Artabanus I.
- Featured: Mithridates I (map clip of Media and Mesopotamia, 148–138 BCE) and Mithridates II (clip covering Characene, the Han embassy, Armenia, Sulla and Gotarzes).
- Verbatim quotes only from Watson's Justin, Hamilton & Falconer's Strabo and Dryden/Clough's Plutarch. Shiji 123 is paraphrased.
- Flagged: Tiridates, Justin vs Strabo on Arsaces' origin, Assar's lower chronology, "Arsaces IV", Phraates II's dates and death site, Artabanus I/II numbering, Tocharii = Yuezhi, Mithridates II's parentage, the Sulla date (96 vs 92), 400 vs 4,000 free men, "feudalism".

**Next king:** Gotarzes I (`gotarzes-i`, c. 91–80 BCE).

## 2026-10-31 — Parthians, batch 2: Gotarzes I to Vonones I

**Done in this pass**

- Short pages (`dark.ts`): Gotarzes I, Orodes I, Sinatruces, Phraates III, Mithridates III, with every date flagged against the Babylonian tablets and the Sellwood/Assar/Olbrycht disagreements.
- Featured: Orodes II (reign map 57–37 BCE, animated Carrhae diagram in six phases, sections on Surena, Carrhae, Crassus' death after Plutarch, the prisoners in Merv, Pacorus I and Orodes' death) and Phraates IV (Antony's 36 BCE campaign map, the return of the standards in 20 BCE, Musa and the sons sent to Rome).
- Short pages (`late.ts`): Phraates V and Musa, Orodes III, Vonones I.
- Verbatim quotes only from Dryden/Clough's Plutarch, Watson's Justin, Whiston's Josephus and Bushnell's Res Gestae. Dio, Tacitus and Velleius are paraphrased or quoted through Iranica.
- `BattleDiagram` gained an optional `sides` legend (Parthians/Romans).
- Flagged: Mithridates III/IV numbering, the Carrhae army sizes, whether Crassus' death was a trap, the Shami statue as "Surena", the Liqian legend, the Gindarus anniversary, Orodes' death (parricide vs grief), the thirty brothers, Phraaspa's site, the 20 BCE date and treaty, who gave Musa, the incest story, Orodes III's death (feast vs hunt).
- Left out as unverified: Surena's personal name, any epithet for Phraates IV beyond the coins, Tacitus quoted verbatim.

**Next king:** Artabanus II (`artabanus-ii`, 12–38 CE).

## 2026-10-31 — Parthians, batch 3: Artabanus II to Vologases III

**Done in this pass**

- Carrhae perf: the pages never load the GIFs. They play MP4/WebM with a poster, and the GIFs (including the new 640px share copy) are download links only.
- `common.ts`: new coordinates (Nehardea, Nisibis, Cilicia, the Arsanias, Hatra, Spasinou Charax, Vologesocerta, the Alans), new sources (Tacitus *Annals*/Church & Brodribb, Josephus *Antiquities*/Whiston, Iranica "Artabanus iii", Boyce "Gōdarz", Kellens "Avesta", Kahrstedt 1950, Dąbrowa 1983, Hou Hanshu/Hill) and coin and relief photos (CNG CC BY-SA 3.0, Gdr public domain, Lendering CC0), with licences checked.
- Featured: Artabanus II (`artabanus2.ts`). Sections cover his origin, Rome and the "lands of Cyrus" letter, the king and the nobles, Asineus and Anileus, the two exiles and Izates, and Seleucia's senate.
- `brothers.ts`: Vardanes I, Gotarzes II (Meherdates, Mount Sambulos, the Bisotun "Gotarzes" relief) and Vonones II.
- Featured: Vologases I (`vologases1.ts`). Sections cover Armenia 52–63, Rhandeia, the crown at Nero's statue, Vardanes II inside, and the Avesta tradition.
- `second-century.ts`: Pacorus II (with Artabanus III and the Han envoy/gift inside), Osroes I (Trajan's war, Hatra, Hadrian) and Vologases III (with Le Rider's Vologases II inside, and the Alans).
- Verbatim quotes only from Church & Brodribb's Tacitus and Whiston's Josephus, each checked against the Wikisource or Gutenberg text. Dio and the Hou Hanshu are paraphrased or reached through Iranica.
- Flagged: who succeeded Artabanus II (Vardanes or Gotarzes), how Gotarzes was related to him, the date of the bridge meeting (Tiberius or Caligula), Tacitus vs Josephus on the exiles, the causes of the Seleucia revolt, the Bisotun relief as Gotarzes II (Herzfeld vs Chaumont), the Shahnameh Gōdarz link (legend), Vonones II as king of Media or Armenia and whether he reigned at all, the Charinda/Sindes and Sambulos sites, the "yoke" rumour, the "Valaxš" of the Avesta as Vologases I, the date of Vologases I's death, Le Rider's Vologases II/III numbering, Tiaozhi = Characene, "Manqu" = Pacorus, and the Parthians blocking Gan Ying.
- Left out as unverified: Dio's account of Tiridates in Rome, Vologesocerta's founding, Pacorus II and Decebalus, and any quote from Dio or the Hou Hanshu.

**Next king:** Vologases IV (`vologases-iv`, 147–191 CE).

## 2026-10-31 — Parthians, batch 4 (last): Vologases IV to Artabanus IV

**Done in this pass**

- `common.ts`: new coordinates (Hormozgan near Golpayegan, Edessa, Syria, Firuzabad), new sources (Herodian/Echols on Livius, Iranica "Ardašīr I") and coins for Vologases IV, Osroes II, Vologases V, Vologases VI and Artabanus IV (CNG CC BY-SA 3.0, Gdr public domain), with licences read from the Commons API.
- `vologases4.ts`: Vologases IV (the war of 161–166, Seleucia and Ctesiphon at the end of 165 or early 166, the epidemic) and Osroes II, a coin-only king newly added to `classical.ts`.
- `severan.ts`: Vologases V (Severus' war of 195–199, the sack of Ctesiphon on 28 January 198, Hatra, the new provinces, Pāpak's revolt) and Vologases VI (the split with Artabanus).
- Featured: Artabanus IV (`artabanus4.ts`), with a reign map from 213 to 224 and a clip, and an animated four-phase Nisibis diagram with fa and en clips. Sections cover Caracalla's proposal, Nisibis and Hormozgan.
- Verbatim quotes only from Echols' Herodian (3.9.11–12, 4.10.4, 4.11.5, 4.14.6, 4.15.4, 6.2.7). Cassius Dio (LacusCurtius) could not be fetched; nothing is quoted from him, and his version is reached only through Iranica.
- Flagged:
  - Herodian vs Iranica on the proposal: Herodian has Artabanus accept, followed by the massacre, while Iranica has him refuse.
  - The massacre's site.
  - Nisibis: Herodian calls it a draw, but Iranica reads it as a Roman defeat (50 million denarii).
  - The 28 April 224 date (Nöldeke, "probably").
  - Hormozgan's site.
  - The 226 coronation.
  - The order of Ctesiphon and Hatra in 198 (Herodian vs Iranica/Dio), and Herodian's "Artabanus" for Vologases V.
  - The Vologases numbering in Iranica's "Ardašīr I".
  - The end dates of Vologases IV, V and VI, and the 227/228 coin of Vologases VI.
  - The Antonine Plague link.
  - Osroes II's existence beyond coins.
- Left out as unverified: Dio's account of the Arbela tombs (given only via the Livius note), details of the destruction of Seleucia in 165, Artabanus' regional base, and any Tabari quote.

**Next king:** Ardashir I (Sasanian) (`ardashir-i`, 224–242 CE).

## 2026-10-31 — Sasanians, batch 1: Ardashir I to Narseh

**Done in this pass**

- Featured: Ardashir I (`ardashir-i`) and Shapur I (`shapur-i`), each with a reign map and clip; Shapur I also has an animated Edessa battle diagram (fa/en GIF). Quotes are verbatim from published ŠKZ translations, with citations.
- `CampaignMap.tsx` / `featured/types.ts`: optional `dy` place-label shift (the `left` flag mirrors in RTL); used to separate the Ctesiphon and Misiche labels on the Shapur I map.
- `common.ts`: Satala and Ahvaz coordinates.
- `short.ts`: Hormizd I, Bahram I, Bahram II and Bahram III. Flagged: the regnal chronology (Shahbazi vs Skjærvø/Weber) and Mani's death year (274 Henning vs 276 Weber). Bahram III's surrender comes from Paikuli; only his later fate is unknown.
- `narseh.ts`: Narseh, covering Paikuli (NPi §4 and §91, tr. Skjærvø), Galerius (Callinicum 297, Osxa 298) and the Peace of Nisibis. Flagged: the treaty year (298 per Iranica vs 299). The clauses are not listed, because the treaty text does not survive; only Petros Patrikios' summary is mentioned.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Hormizd II (`hormizd-ii`).

## 2026-10-31 — Sasanians, batch 2: Hormizd II to Bahram V Gur

**Done in this pass**

- `short2.ts`: Hormizd II (`hormizd-ii`) and Adur-Narseh (`adur-narseh`).
- Featured: Shapur II (`shapur-ii`), with a reign clip and an animated battle diagram of Julian's 363 campaign (fa/en GIF). The womb-crowning story is labelled as tradition.
- `short3.ts`: Ardashir II, Shapur III, Bahram IV and Yazdegerd I. Quotes are verbatim from Agathias (tr. Frendo), Procopius (tr. Dewing) and the Sasanika ŠTBn-II translation. Flagged: the Armenian partition date (Shahbazi vs Klíma) and Yazdegerd I's guardianship of Theodosius II (Agathias doubts it). Items found only on Wikipedia were left out, including Shapur III's tent story.
- Featured: Bahram V Gur (`bahram-v`), with a reign clip and an animated Kušmēhan battle diagram. Flagged: the lions-and-crown ordeal, the identity of the eastern enemy (Klíma vs Grenet) and the date of the Anatolius embassy (Dewing's margin gives 441, under Yazdegerd II). The Haft Peykar section is labelled as tradition, and tests check both labels.
- `common.ts`: Arbela, Caucasus and Constantinople coordinates.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Yazdegerd II (`yazdegerd-ii`).

## 2026-10-31 — Sasanians, batch 3: Yazdegerd II to Zamasp

**Done in this pass**

- Featured: Yazdegerd II (`yazdegerd-ii`), with a reign clip and an animated Avarayr (451) battle diagram (fa/en GIF), after Elishe (tr. Thomson) and Łazar Pʿarpecʿi. Flagged: the army sizes and Elishe's date and Maccabean framing.
- Fix: removed the unsupported claim that the treaty of Nvarsak (484) gave the Armenians religious freedom. The page now says only what Chaumont reports: Balash made peace with Vahan Mamikonian and made him marzban.
- `short4.ts`: Hormizd III, Balash and Zamasp (`jamasp`). Flagged: the Hephthalite help for Peroz (labelled as tradition), whether Balash was Peroz's brother or son, and Zamasp's fate (pardoned, blinded or executed).
- Featured: Peroz I (`peroz-i`), with a reign clip and an animated Hephthalite trench diagram. Every trench phase is marked disputed because it rests on Procopius alone. Procopius 1.3–1.4 is quoted verbatim, including his own doubt about the pearl. The famine's scale is also flagged.
- Featured: Kavad I (`kavad-i`), with a reign clip and animated Dara (530) and Callinicum (531) diagrams, after Procopius 1.13–1.18. The Mazdak section names every source as hostile or outside, sets out the scholars' dispute (Shahbazi, Kreyenbroek, Schindel, Gaube) and keeps the property-rights reading separate, as our own. Amida (503) is covered with Procopius 1.7 verbatim.
- `common.ts`: Avarayr, Damghan, Ray, Balkh, Dara, Martyropolis and Albania coordinates.
- Battle diagram unit ids are now unique per side on the Kavad page; shared ids had left ghost labels in the clip.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Khosrow I (`khosrow-i`).

## 2026-10-31 — Sasanians, batch 4: Khosrow I to Bahram VI Chobin

**Done in this pass**

- Checked the dark gap at the bottom of the Kavad I fa screenshot. It was not a page bug: the reveal-on-scroll sections had not fired before the full-page shot. The screenshot script now scrolls through the page first, and the shots were retaken.
- Featured: Khosrow I Anushirvan (`khosrow-i`), with a reign clip (including the schematic sea route to Yemen) and an animated diagram of the capture of Antioch (540) after Procopius 2.8. The tax reform and land survey section gives the scholars' dispute (Grignaschi vs Rubin) and keeps the property-rights reading separate, as our own. Other sections cover the Endless Peace (532), the Lazic War, the Hephthalites and Turks, and the Athenian philosophers (Agathias 2.28–2.31 verbatim). Flagged: the date of the Hephthalite defeat (Bivar vs Shahbazi) and the Gondēšāpur "academy", which Iranica calls unproven. The Borzuya herb tale and chess are labelled as tradition, and the chain of justice as legend (Siyasatnama); tests check all three labels.
- `classical.ts`: the Khosrow I summary no longer mentions a Gondēšāpur university. The Bahram Chobin summary now reads "a king from outside the Sasanian house" instead of "the only non-Sasanian king of this period".
- Hormizd IV (`hormizd-iv`): a short page with the Menander and Nöldeke judgments quoted from Shahbazi's Iranica article. Flagged: the Turkish-khagan mother (Shahbazi calls it chronologically impossible) and Khosrow II's part in his father's murder.
- Featured: Bahram VI Chobin (`bahram-chobin`), with a reign clip (the 588–589 eastern victory, the march on Ctesiphon and the flight east) and an animated diagram of the final battle of 591. Flagged: the chain-and-spindle story (Theophylact's Albania version), the date of the coronation (summer 590 vs Nowruz 591) and the place and length of the final battle (Urmia and three days vs Ganzak and one day, Shahbazi vs Howard-Johnston). The Bahrām Čōbīn-nāma section is labelled as a literary tradition.
- `common.ts`: coordinates for Petra, Phasis, Weh-Antioch, Bukhara, Baykand, Herat, Sanaa, Hadramaut, Ubulla, Ganzak (approximate), Nahrawan, Urmia, Darband and Qumes.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Khosrow II (`khosrow-ii`).

## 2026-10-31 — Sasanians, batch 5: Khosrow II to Yazdegerd III (Sasanian program complete)

**Done in this pass**

- Featured: Khosrow II Parviz (`khosrow-ii`), with a reign clip of the 602–628 war and an animated Nineveh (627) diagram (fa/en). Sections cover his flight to Byzantium and Maurice, the war, Nineveh, Hira and Dhi Qar, Taq-e Bostan, Shirin and Barbad (labelled as tradition), and his fall and death. Flagged: the war's start date, the date of Dhi Qar, and the dating of the Taq-e Bostan iwan.
- `short5.ts`: Kavad II Sheroe, Ardashir III and Shahrbaraz.
- Boran (`boran`): a featured-level page on her rise, justice measures and coins. Flagged: the vizier's name (Tabari vs Sebeos) and the True Cross return.
- Azarmidokht (`azarmidokht`): her page, with the 630–632 claimants grouped. Flagged: the two Tabari accounts of her death and the numbering of Hormizd V/VI.
- Featured: Yazdegerd III (`yazdegerd-iii`), with a reign clip (Ctesiphon to Marw, then Zaranj and Suyab) and animated Qadisiyyah and Nahavand diagrams (fa/en). Sections cover Qadisiyyah, the fall of Ctesiphon, Nahavand, the flight east and death near Marw, and Peroz and Narseh in China. Flagged: the dates of both battles (Morony, Pourshariati, Bosworth), Tabari's conflicting accounts of the death, his age at accession, and the two Tang histories on Peroz. Verbatim quotes come from Lewental (Iranica) and Tabari XV (tr. Humphreys).
- `scripts/render-campaign-clip.py`: the battle-phase counter is now read from "Phase N / M" only. A date like 636/637 had been read as 637 phases, which made the render hang.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**The Sasanian program is complete, from Ardashir I to Yazdegerd III.**

## 2026-10-31 — Shilhak-Inshushinak, and a new rulers-at-a-glance page

**Done in this pass**

- Featured: Shilhak-Inshushinak (`shilhak-inshushinak`), the Middle Elamite king after Shutruk-Nakhunte and Kutir-Nakhunte. The page has a dossier, a timeline of ten events, an animated campaign clip (fa/en) of the raids towards the Diyala, Babylonia and Arrapha/Nuzi, and epithets from his own inscriptions (King of Anshan and Susa; beloved servant of Kiririsha and Inshushinak; enlarger of the kingdom; son of Shutruk-Nakhunte). Sections cover the sources, his life, titles, campaigns (no army account survives; the page says so), building (the rebuilt “grove” temples and the Liyan quote), religion (the Sit-shamshi bronze), law (the Kuk-kirmash quote, with our reading clearly marked as interpretation), economy and family.
- Sources: Vallat (Encyclopaedia Iranica, “Elam i” and “Susa ii”), Basello 2016, Potts 1999 (ch. 7), König 1965 (EKI 32–59), Vallat 1985, Harper et al. 1992 (no. 87), Gautier 1909, Louvre collection records (the Sit-shamshi Sb 2743, the stele Sb 147 = EKI 48, and the inscribed bricks Sb 1619 and Sb 20714) and British Museum records (the Bar-Uli chalcedony; Liyan).
- Quotes are the Louvre’s published French translations, marked `lang: 'fr'`. The Persian renderings are ours, and the page says so. The dossier model now supports French and German translations in quotes.
- Flagged on the page: the reign dates (c. 1150–1120 vs 1140–1120), the order and placing of the EKI 54 place list, Vallat’s brother–sister marriage reconstruction (disputed), the numbering of Kutir-Nakhunte II/III, the Bar-Uli object’s findspot, and the Susa campaign step (disputed). The Louvre brick Sb 11945 is captioned neutrally as an inscribed brick.
- New feature: `/kings` (“فرمانروایان ایران در یک نگاه”), a reign ribbon of all 216 rulers in 24 dynasty lanes. It has era presets, zoom and pan, and it packs overlapping reigns (rival claimants) into separate rows. Featured dossiers are marked ★. Tapping two bars (or picking from two lists) opens a comparison card with both reigns on one axis, each reign’s length, epithet chips, and the overlap or gap in years (counted with no year 0). The state lives in the URL (`?a=&b=&from=&to=`), so a comparison can be shared. A “longest reigns in our data” list marks early dates as traditional and approximate. Pure helpers live in `src/lib/reigns.ts` and are tested. The page is in the nav, the footer, the sitemap and the prerender list.
- Not verified: page numbers in Potts 1999 (only the chapter is cited).

**Next king:** Deioces (`deioces`), the first Median king. He is known only from Herodotus, so the page must be labelled as Herodotus’ tradition, with the Assyrian “Daiukku” evidence kept separate.

*Correction (2026-10-31): this “Next king” line is out of date. Deioces, Cyaxares and Astyages were done in later passes (see below), and the program then moved on through the post-Islamic dynasties.*

## 2026-10-31 — Catch-up: passes recorded only in commit messages

These passes were committed without a log entry. Each one is listed here with its commit, so the log matches the history again.

- Elam and the Medes: 11 sourced Elamite rulers from Awan to the last Neo-Elamite king, and sourced Median entries with Herodotus’ tradition labelled (`0dd193d`). Featured Cyaxares, with the Nineveh campaign from ABC 3 (`cb7ca99`). Featured Deioces and Astyages, with the Assyrian and Babylonian evidence kept apart (`cb872ab`).
- Seleucids: sourced descriptions; Antiochus V–VII and Alexander Balas added; the dynasty now ends at 129 BCE (`c7c929b`).
- Tahirids (`424fb91`), Saffarids with featured Yaʿqub b. Layth (`38d27da`), Samanids with featured Esmaʿil (`eacd5c9`), Ziyarids (`d212831`), Buyids with featured ʿAdud al-Dawla (`fcd799d`), Ghaznavids with featured Mahmud (`1cd66ff`), Seljuks with Alp Arslan, Manzikert and Malikshah (`4e31e7a`), Khwarazmshahs (`2719e36`), Ilkhanids with Hulagu and Ghazan (`26e38da`), Timurids with Timur, Shahrukh, Gowharshad and Ulugh Beg (`040f128`), Qara Qoyunlu and Aq Qoyunlu with featured Uzun Hasan (`bed6b0f`).
- Safavids with featured Ismail I and Abbas I (`0e84a8f`), Afsharids with featured Nader Shah (`853aef1`), Zands with featured Karim Khan (`48d9ca5`).
- Qajars I: first Agha Mohammad Khan and Fath-Ali Shah work, the Russo-Persian wars, and the Golestan and Turkmanchay texts from Hurewitz (`0bb5f05`).
- Map and media fixes along the way: `cf92b39`, `990fba1`, `466afc1`, `8daf192`, `d6ac4d9`, `32f1b98`, `0c0c61b`.

## 2026-10-31 — Qajars II: Agha Mohammad Khan featured

**Done in this pass**

- Featured: Agha Mohammad Khan Qajar (`agha-mohammad`). The page has 16 life events, a life map, a campaign map and clip (fa/en) running Tehran → Shiraz → Kerman → Bam → Ardabil → Shusha → Tiflis → Moghan → Mashhad → Shusha, and epithet chips (Āḡā; Pīrān-e Vēsa, marked “is said”). Sections cover his castration and years as a hostage in Shiraz, Tehran as the new capital, Shiraz and Kerman (the 1794 massacre and blindings, reported with Perry’s figures; the popular “counted eyes” story is not repeated because it is not in our sources), Lotf-Ali Khan’s end, the Caucasus and the sack of Tiflis, property and the treasury, the state (army, religion, law), and his murder at Shusha. Each section keeps the evidence, our reading and modern memory apart. The property section is clearly labelled as our reading.
- Images (all Wikimedia Commons, licences read from the Commons API): the V&A portrait (c. 1840), a portrait dated 1795 (via Sotheby’s; the date is the catalogue’s), three folios of Saba’s *Shahanshahnameh* (British Library, I.O. Islamic 3442) captioned as court art, and a Rasht gold coin (CC BY-SA 2.5).
- Fixes: the Iranica article “Āḡā Moḥammad Khan Qājār” is by J. R. Perry. It had been credited to Hambly, and this is now corrected everywhere. Hitchins’ “Georgia ii” (Iranica) was added as a source. On the Fath-Ali page, the date disputes are now flagged: Tehran accession 1786 (Amanat) vs 1788–89 (Perry); Tiflis September 1795 (Hitchins) vs spring 1796 (Perry); death 17 June 1797 (Perry) vs May 1797 (Amanat).
- Epithets: Agha Mohammad Khan (Āḡā; Pīrān-e Vēsa). Fath-Ali Shah: Bābā Khan, Jahānbānī, Šāhanšāh, Ḵāqān (all from Amanat, Iranica).
- The Qajar dynasty entry was rewritten: sourced summary and ruler descriptions, plus 1792 Shiraz, 1794 Kerman, 1796 coronation and Mashhad, and the 1797 murder.
- Tests: date-dispute flags, Kerman and Tiflis figures with their source, Perry (not Hambly) attribution, and the campaign order. The prerender crawler now includes `/king/agha-mohammad` and `/en/king/agha-mohammad`.
- Not verified: Hambly’s chapters in *CHI* VII were not consulted directly; the 1795 date on the Sotheby’s portrait; the name “Krtsanisi” (it is not in Perry or Hitchins and is used here as the conventional name of the battle).

**Next king:** Fath-Ali Shah (`fath-ali`) enrichment (court art, the princes’ system, the 1804–13 and 1826–28 wars as campaign clips), then Mohammad Shah (`mohammad-shah`).
