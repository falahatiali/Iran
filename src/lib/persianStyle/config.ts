/** What the Persian style check reads and what it leaves alone. Paths are repo-relative with forward slashes. */
export const STYLE_CONFIG = {
  roots: ['src', 'e2e', 'server'],
  extensions: ['.ts', '.tsx', '.json'],
  /** never scanned: generated code, the checker and its data, unit tests (they hold deliberate bad examples) */
  exclude: [
    /\.test\.tsx?$/,
    /^src\/routeTree\.gen\.ts$/,
    /^src\/lib\/persianStyle\//,
    /^src\/data\/style\//,
    // verbatim Ganjoor text: the poets' spelling is not ours to correct (scripts/extract-ganjoor-*.py)
    /^src\/data\/library\/[^/]+\/text\//,
    /^src\/data\/shahnameh\/poems\//,
    // the dossier's quoted bayts are copied from those poem files by scripts/shahnameh-dossier.ts
    /^src\/data\/shahnameh\/dossier\/stats\.json$/,
    // «نام تو در تاریخ» quotes one Shahnameh couplet per name from Ganjoor, verbatim (scripts/names.ts)
    /^src\/data\/names\/text\//,
    /^src\/data\/safarnameh\/(sections\/\d+|titles)\.json$/,
    // portrait credits are the Commons authors' own words (names, licences), verbatim
    /^src\/data\/portraits\//,
    // the «زادگاه من» city dataset is Wikidata's labels and aliases, verbatim (scripts/cities-dataset.py)
    /^src\/data\/cities\/generated\//,
    /^src\/data\/library\/mantiq\/sections\.gen\.ts$/,
    // the 28 Mordad dossier is ported word for word from its source repository (see the file's header)
    /^src\/data\/mordad28\/dossier\.ts$/,
  ],
  /** property names whose value is quoted verbatim (verse, historical quotations): no rule touches them */
  verbatimKeys: new Set(['verse', 'verses', 'bayt', 'beyt', 'couplet', 'couplets', 'hemistich', 'hemistichs', 'mesra', 'lines', 'quotations', 'first', 'poem']),
  /** not prose: search keywords keep the misspellings readers type; article titles are link targets */
  ignoredKeys: new Set(['keywords', 'article']),
  /** citation fields: names there are spelled as the cited work spells them, so the lexicon stays out */
  citationKeys: new Set(['source', 'sources', 'ref', 'refs', 'cite', 'citation', 'citations', 'bibliography', 'publisher', 'work', 'author', 'authors', 'channel', 'videos', 'credit', 'license']),
  /** files the lexicon never touches: bibliographies, and lists of real people's names (a victim named «هلاکو» keeps it) */
  lexiconExemptFiles: [/(^|\/)sources\.ts$/, /(^|\/)bibliography\.ts$/, /^src\/data\/dey1404\/names\.json$/, /^src\/data\/notables\/notables\.json$/],
  lexiconPath: 'src/data/style/lexicon.json',
  allowlistPath: 'src/data/style/allowlist.json',
} as const
