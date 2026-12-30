/* Cuts the line images of «خط‌خوان» from the public-domain scan they come from (macOS: sips and cwebp).
 * The scan is the Columbia University leaf MS Or 404 (Grey Box), Internet Archive item ldpd_14642709_000, page 1 of
 * its JP2 zip. Each box is [x, y, width, height] in pixels of that JP2 (5282 x 7456). Usage:
 *   npx tsx scripts/khat-khan-crops.ts            (downloads the zip into a temp folder)
 * Output: public/media/khat-khan/<id>.webp, 720 px wide. */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { LINES } from '../src/data/khat-khan/lines'

const dir = mkdtempSync(join(tmpdir(), 'khat-'))
const zip = join(dir, 'jp2.zip')
execFileSync('curl', ['-sSL', '-A', 'iran-history-site khat-khan crop script', '-o', zip, 'https://archive.org/download/ldpd_14642709_000/ldpd_14642709_000_jp2.zip'])
execFileSync('unzip', ['-oq', zip, '-d', dir])
const png = join(dir, 'page.png')
execFileSync('sips', ['-s', 'format', 'png', join(dir, 'ldpd_14642709_000_jp2', 'ldpd_14642709_000_0000.jp2'), '--out', png], { stdio: 'ignore' })
const out = join(import.meta.dirname, '..', 'public', 'media', 'khat-khan')
mkdirSync(out, { recursive: true })
for (const l of LINES) {
  const [x, y, w, h] = l.box
  const crop = join(dir, `${l.id}.png`)
  execFileSync('sips', ['-c', String(h), String(w), '--cropOffset', String(y), String(x), png, '--out', crop], { stdio: 'ignore' })
  const small = join(dir, `${l.id}-s.png`)
  execFileSync('sips', ['-Z', '720', crop, '--out', small], { stdio: 'ignore' })
  const file = join(out, `${l.id}.webp`)
  execFileSync('cwebp', ['-quiet', '-q', '55', '-m', '6', small, '-o', file])
  if (!existsSync(file)) throw new Error(`no output for ${l.id}`)
  console.log(l.id, `${Math.round(statSync(file).size / 1024)} KB`)
}
