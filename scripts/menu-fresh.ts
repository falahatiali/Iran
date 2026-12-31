/* Writes src/data/menuFresh.ts: the pages of «تازه‌ها» (src/data/whatsNew.ts) that are new enough to carry the «تازه»
 * mark in the menus. «New» is measured from the newest entry, not from the clock, so server and browser agree and the
 * mark ages off by itself when newer entries arrive. The menus import the small result, not the whole list. Runs in
 * `npm run build`; menu.test.ts fails if the committed file is out of date. */
import { writeFileSync } from 'node:fs'
import { freshPaths } from '../src/lib/menuFresh'
import { WHATS_NEW_ENTRIES } from '../src/data/whatsNew'

writeFileSync(new URL('../src/data/menuFresh.ts', import.meta.url), `/* Written by scripts/menu-fresh.ts from src/data/whatsNew.ts. Do not edit by hand. */\nexport const FRESH_PATHS: readonly string[] = ${JSON.stringify(freshPaths(WHATS_NEW_ENTRIES), null, 2)}\n`)
