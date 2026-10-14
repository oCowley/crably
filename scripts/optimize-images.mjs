/**
 * Otimiza as imagens pesadas do site.
 * Uso: node scripts/optimize-images.mjs
 * (usa o sharp já presente em node_modules como dependência do Next)
 *
 * - scripts/assets/crably.png  -> public/images/crably.webp (foto da equipe, 1440px)
 * - public/images/og-image.svg -> public/images/og-image.png (1200x630)
 * - public/images/dashboard-{dark,light}.png -> redimensionadas para 1600px e
 *   quantizadas (capturas do painel usadas no hero e no login)
 */
import sharp from 'sharp'
import { existsSync, renameSync, statSync } from 'node:fs'

const kb = (p) => Math.round(statSync(p).size / 1024) + ' KB'

// Foto da equipe: renderizada a ~720px (1440px @2x)
if (existsSync('scripts/assets/crably.png')) {
  const src = 'scripts/assets/crably.png'
  const out = 'public/images/crably.webp'
  await sharp(src).resize({ width: 1440, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out)
  console.log(`${src} (${kb(src)}) -> ${out} (${kb(out)})`)
}

// OG image: PNG 1200x630 a partir do SVG (scrapers de OG não renderizam SVG)
{
  const src = 'public/images/og-image.svg'
  const out = 'public/images/og-image.png'
  await sharp(src, { density: 150 }).resize(1200, 630).png({ compressionLevel: 9 }).toFile(out)
  console.log(`${src} -> ${out} (${kb(out)})`)
}

// Capturas do painel (hero e login): 1600px de largura, PNG com paleta
for (const name of ['dashboard-dark', 'dashboard-light']) {
  const src = `public/images/${name}.png`
  if (!existsSync(src)) continue
  const tmp = `public/images/${name}.tmp.png`
  const before = kb(src)
  await sharp(src)
    .resize({ width: 1600, withoutEnlargement: true })
    .png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 })
    .toFile(tmp)
  renameSync(tmp, src)
  const meta = await sharp(src).metadata()
  console.log(`${src}: ${before} -> ${kb(src)} (${meta.width}x${meta.height})`)
}
