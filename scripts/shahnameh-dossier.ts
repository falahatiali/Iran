/* Counts who is named in which bayt of the Shahnameh stories on the site and writes the small file the dossier
 * pages read: `npm run shahnameh:dossier`. A unit test fails when the file is older than the poems or the people. */
import { writeFileSync } from 'node:fs'
import { buildDossierStats } from '../src/data/shahnameh/dossier/build'

const stats = await buildDossierStats()
const file = new URL('../src/data/shahnameh/dossier/stats.json', import.meta.url)
writeFileSync(file, `${JSON.stringify(stats)}\n`)
console.log(`dossier: ${Object.keys(stats.people).length} people, ${stats.baytCount} bayts, ${Object.keys(stats.quotes).length} quoted`)
