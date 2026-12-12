import { writeFileSync } from 'node:fs'
import { computeHealth, healthMarkdown } from '../src/data/health'

const h = computeHealth()
const md = healthMarkdown(h)
if (process.argv.includes('--write')) {
  writeFileSync(new URL('../docs/DATA_HEALTH.md', import.meta.url), md)
  console.log('docs/DATA_HEALTH.md written')
} else console.log(md)
