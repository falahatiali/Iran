#!/usr/bin/env node
/**
 * Builds the responsive AVIF/WebP set for an illustrated Shahnameh story
 * (public/media/shahnameh/<slug>/<slug>-NN[-WIDTH].{avif,webp} plus manifest.json).
 *
 *   node scripts/shahnameh-story-images.mjs --slug zahhak --src /workspace/shahnameh-visuals/zahhak/selected
 *   node scripts/shahnameh-story-images.mjs --slug fereydun --src <dir> 05 06
 *
 * Source files in --src are named <slug>-NN.jpg (or .jpeg/.png). NN is the stable scene id.
 * Output names never change, so a scene can be swapped by rerunning this script.
 * Haft Khan keeps its own script (scripts/haft-khan-images.mjs) because its sources are split
 * across override, current and placeholder folders.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import sharp from 'sharp'

const repo = path.resolve(import.meta.dirname, '..')
/** 1200 is the largest file and carries no width suffix; the others are suffixed. */
const WIDTHS = [480, 800, 1200]
const AVIF = { quality: 45, effort: 6 }
const WEBP = { quality: 74, effort: 6 }

function arg(name) {
  const i = process.argv.indexOf(name)
  return i >= 0 ? process.argv[i + 1] : undefined
}

const slug = arg('--slug')
const srcDir = arg('--src')
if (!slug || !/^[a-z0-9-]+$/.test(slug) || !srcDir) {
  process.stderr.write('usage: node scripts/shahnameh-story-images.mjs --slug <slug> --src <dir> [NN ...]\n')
  process.exit(1)
}
if (!existsSync(srcDir)) {
  process.stderr.write('source folder not found: ' + srcDir + '\n')
  process.exit(1)
}

const only = new Set(
  process.argv.slice(2).filter((a, i, all) => /^\d{1,2}$/.test(a) && all[i - 1] !== '--slug' && all[i - 1] !== '--src').map((s) => s.padStart(2, '0')),
)

const sources = new Map()
for (const file of readdirSync(srcDir)) {
  const m = file.match(new RegExp('^' + slug + '-(\\d{2})\\.(jpe?g|png)$', 'i'))
  if (!m) continue
  const full = path.join(srcDir, file)
  const prev = sources.get(m[1])
  if (!prev || statSync(full).mtimeMs > statSync(prev).mtimeMs) sources.set(m[1], full)
}

const outDir = path.join(repo, 'public/media/shahnameh', slug)
mkdirSync(outDir, { recursive: true })
const manifestPath = path.join(outDir, 'manifest.json')
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {}

let total = 0
const ids = [...sources.keys()].sort()
if (!ids.length) {
  process.stderr.write('no ' + slug + '-NN images in ' + srcDir + '\n')
  process.exit(1)
}
for (const nn of ids) {
  if (only.size && !only.has(nn)) continue
  const file = sources.get(nn)
  const meta = await sharp(file).metadata()
  const sizes = []
  for (const w of WIDTHS) {
    const suffix = w === 1200 ? '' : '-' + w
    const base = sharp(file).rotate().resize({ width: Math.min(w, meta.width ?? w), withoutEnlargement: true })
    for (const [ext, buf] of [
      ['avif', await base.clone().avif(AVIF).toBuffer()],
      ['webp', await base.clone().webp(WEBP).toBuffer()],
    ]) {
      const out = path.join(outDir, slug + '-' + nn + suffix + '.' + ext)
      await sharp(buf).toFile(out)
      total += statSync(out).size
      sizes.push(w + '.' + ext + '=' + Math.round(buf.length / 1024) + 'KB')
    }
  }
  const width = Math.min(1200, meta.width ?? 1200)
  manifest[nn] = {
    width,
    height: Math.round((width * (meta.height ?? 675)) / (meta.width ?? 1200)),
    source: path.basename(file),
  }
  process.stdout.write(nn + '  ' + path.basename(file) + '  ' + meta.width + 'x' + meta.height + '  ' + sizes.join('  ') + '\n')
}
writeFileSync(manifestPath, JSON.stringify(Object.fromEntries(Object.entries(manifest).sort()), null, 2) + '\n')
process.stdout.write('total ' + (total / 1024 / 1024).toFixed(2) + ' MB in ' + path.relative(repo, outDir) + '\n')
