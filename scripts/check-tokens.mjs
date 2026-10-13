#!/usr/bin/env node
/**
 * Gate do design system v3: procura paleta crua do Tailwind e cores fixas que
 * quebram o light mode. `--strict` sai com código 1 se houver ocorrências
 * (vira gate após a migração). Sem a flag, só imprime o relatório.
 *
 *   node scripts/check-tokens.mjs            # relatório
 *   node scripts/check-tokens.mjs --strict   # gate (npm run lint:tokens)
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
const DIRS = ['app', 'components', 'lib', 'contexts', 'hooks']
const EXT = /\.(tsx?|css)$/
const SKIP = /node_modules|\.next|snippet\.generated\.ts$/

const PATTERNS = [
  {
    name: 'paleta crua',
    re: /\b(?:bg|text|border|ring|from|via|to|fill|stroke|shadow|divide|outline|decoration|placeholder)-(?:green|emerald|red|rose|blue|sky|indigo|amber|yellow|orange|purple|violet|teal|neutral|gray|zinc|slate|stone|lime|cyan|fuchsia|pink)-(?:50|[1-9]00|950)(?:\/\d+)?\b/g,
  },
  {
    name: 'preto/branco fixos',
    re: /\b(?:bg|text|border|shadow|ring|from|to|via)-(?:black|white)(?:\/\d+)?\b/g,
  },
  { name: 'color-scheme forçado', re: /\[color-scheme:dark\]/g },
  { name: 'transition-all', re: /\btransition-all\b/g },
]

// Exceções documentadas (overlays sobre foto, QR mat). Linha precisa conter o marcador.
const ALLOW_MARK = /ds-allow/

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (SKIP.test(full)) continue
    const st = statSync(full)
    if (st.isDirectory()) walk(full, out)
    else if (EXT.test(name)) out.push(full)
  }
  return out
}

const strict = process.argv.includes('--strict')
let total = 0
const perFile = []

for (const dir of DIRS) {
  let files = []
  try {
    files = walk(join(ROOT, dir))
  } catch {
    continue
  }
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split('\n')
    let count = 0
    const samples = []
    lines.forEach((line, i) => {
      if (ALLOW_MARK.test(line)) return
      for (const { name, re } of PATTERNS) {
        re.lastIndex = 0
        const matches = line.match(re)
        if (matches) {
          count += matches.length
          if (samples.length < 3) samples.push(`L${i + 1} ${name}: ${matches.slice(0, 3).join(', ')}`)
        }
      }
    })
    if (count > 0) {
      total += count
      perFile.push({ file: relative(ROOT, file), count, samples })
    }
  }
}

perFile.sort((a, b) => b.count - a.count)
for (const { file, count, samples } of perFile) {
  console.log(`${String(count).padStart(4)}  ${file}`)
  for (const s of samples) console.log(`        ${s}`)
}
console.log(`\n${total} ocorrência(s) em ${perFile.length} arquivo(s).`)

if (strict && total > 0) {
  console.error('\nlint:tokens falhou: substitua a paleta crua pelos tokens do design system (ver DESIGN_SYSTEM.md).')
  process.exit(1)
}
