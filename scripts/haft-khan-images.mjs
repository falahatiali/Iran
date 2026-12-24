#!/usr/bin/env node
/**
 * Builds the responsive AVIF/WebP set for the illustrated Haft Khan section
 * (public/media/shahnameh/haft-khan/haft-khan-NN[-WIDTH].{avif,webp}).
 *
 *   node scripts/haft-khan-images.mjs            # rebuild every scene that has a source
 *   node scripts/haft-khan-images.mjs 04 05      # rebuild only these scenes
 *
 * Sources, per scene NN (01..16):
 *   1. <override>/haft-khan-NN.jpg  scene-specific approved redraws (the approved dragon redraw for 06, and the Achaemenid Kavus redraws for 13 and 16)
 *   2. <new>/haft-khan-NN.jpg   the current artwork (new Rostam design), default folder below
 *   3. <old>/NN-*.jpg           placeholder artwork used while the new scene does not exist yet
 * Override the folders with HAFT_KHAN_OVERRIDE_DIR, HAFT_KHAN_ART_DIR and HAFT_KHAN_PLACEHOLDER_DIR.
 * Output names never change, so a scene can be swapped by rerunning this script.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import sharp from 'sharp'

const repo = path.resolve(import.meta.dirname, '..')
const OVERRIDE_DIR = process.env.HAFT_KHAN_OVERRIDE_DIR ?? '/workspace/haft-khan-visual/kavus-redesign/scenes'
const NEW_DIR = process.env.HAFT_KHAN_ART_DIR ?? '/workspace/haft-khan-visual/v3-rostam-a/art'
const OLD_DIR = process.env.HAFT_KHAN_PLACEHOLDER_DIR ?? '/workspace/haft-khan-visual/final/art'
const OUT_DIR = path.join(repo, 'public/media/shahnameh/haft-khan')
/** 1200 is the largest file and carries no width suffix; the others are suffixed. */
const WIDTHS = [480, 800, 1200]
const AVIF = { quality: 45, effort: 6 }
const WEBP = { quality: 74, effort: 6 }

const only = new Set(process.argv.slice(2).map((s) => s.padStart(2, '0')))

function sourceFor(nn) {
  const redraw = path.join(OVERRIDE_DIR, `haft-khan-${nn}.jpg`)
  if (existsSync(redraw)) return { file: redraw, kind: 'redraw' }
  const fresh = path.join(NEW_DIR, `haft-khan-${nn}.jpg`)
  if (existsSync(fresh)) return { file: fresh, kind: 'new' }
  if (!existsSync(OLD_DIR)) return null
  // several versions of a scene may sit side by side (e.g. 02-hk02b, 02-hk02g): the newest file wins
  const old = readdirSync(OLD_DIR)
    .filter((f) => f.startsWith(`${nn}-`) && /\.jpe?g$/i.test(f))
    .map((f) => path.join(OLD_DIR, f))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  return old.length ? { file: old[0], placeholder: true } : null
}

mkdirSync(OUT_DIR, { recursive: true })
const manifest = existsSync(path.join(OUT_DIR, 'manifest.json')) ? JSON.parse(readFileSync(path.join(OUT_DIR, 'manifest.json'), 'utf8')) : {}
let total = 0
for (let i = 1; i <= 16; i++) {
  const nn = String(i).padStart(2, '0')
  if (only.size && !only.has(nn)) continue
  const src = sourceFor(nn)
  if (!src) {
    process.stderr.write(`${nn}: no source found\n`)
    continue
  }
  const meta = await sharp(src.file).metadata()
  const sizes = []
  for (const w of WIDTHS) {
    const suffix = w === 1200 ? '' : `-${w}`
    const base = sharp(src.file).rotate().resize({ width: Math.min(w, meta.width ?? w), withoutEnlargement: true })
    for (const [ext, buf] of [
      ['avif', await base.clone().avif(AVIF).toBuffer()],
      ['webp', await base.clone().webp(WEBP).toBuffer()],
    ]) {
      const out = path.join(OUT_DIR, `haft-khan-${nn}${suffix}.${ext}`)
      await sharp(buf).toFile(out)
      total += statSync(out).size
      sizes.push(`${w}.${ext}=${Math.round(buf.length / 1024)}KB`)
    }
  }
  manifest[nn] = { width: Math.min(1200, meta.width ?? 1200), height: Math.round((Math.min(1200, meta.width ?? 1200) * (meta.height ?? 900)) / (meta.width ?? 1600)), source: `${src.kind}:${path.basename(src.file)}` }
  process.stdout.write(`${nn}  ${src.kind.padEnd(11)}  ${path.basename(src.file)}  ${meta.width}x${meta.height}  ${sizes.join('  ')}` + '\n')
}
writeFileSync(path.join(OUT_DIR, 'manifest.json'), JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
process.stdout.write(`total ${(total / 1024 / 1024).toFixed(2)} MB in ${path.relative(repo, OUT_DIR)}` + '\n')
