#!/usr/bin/env node
/**
 * Gera components/demos/<key>/snippet.generated.ts a partir do trecho entre
 * `// @snippet:start` e `// @snippet:end` de cada Demo.tsx, realçado com shiki
 * (tema em variáveis CSS, adapta a dark/light pelos tokens do globals.css).
 *
 *   node scripts/gen-demo-snippets.mjs          # gera
 *   node scripts/gen-demo-snippets.mjs --check  # falha se algum gerado estiver desatualizado
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { codeToHtml, createCssVariablesTheme } from 'shiki'

const ROOT = join(process.cwd(), 'components', 'demos')
const check = process.argv.includes('--check')
const MAX_LINES = 90

const theme = createCssVariablesTheme({ name: 'crably', variablePrefix: '--shiki-', variableDefaults: {}, fontStyle: true })

function dedent(lines) {
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length)
  const min = indents.length ? Math.min(...indents) : 0
  return lines.map((l) => l.slice(min))
}

function extract(source) {
  const lines = source.split(/\r?\n/)
  const start = lines.findIndex((l) => l.includes('@snippet:start'))
  const end = lines.findIndex((l) => l.includes('@snippet:end'))
  if (start < 0 || end < 0 || end <= start) return null
  return dedent(lines.slice(start + 1, end)).join('\n').replace(/\s+$/, '')
}

let stale = 0
for (const key of readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const demoFile = join(ROOT, key, 'Demo.tsx')
  if (!existsSync(demoFile)) continue
  const code = extract(readFileSync(demoFile, 'utf8'))
  if (!code) {
    console.warn(`[snippets] ${key}/Demo.tsx sem marcadores @snippet:start/end`)
    continue
  }
  const lines = code.split('\n').length
  if (lines > MAX_LINES) console.warn(`[snippets] ${key}: ${lines} linhas (máx. recomendado ${MAX_LINES})`)
  const html = await codeToHtml(code, { lang: 'tsx', theme })
  const out = `/* Gerado por scripts/gen-demo-snippets.mjs. Não editar à mão. */
import type { DemoSnippet } from '../types'

const snippet: DemoSnippet = {
  file: 'Demo.tsx',
  lines: ${lines},
  code: ${JSON.stringify(code)},
  html: ${JSON.stringify(html)},
}

export default snippet
`
  const target = join(ROOT, key, 'snippet.generated.ts')
  const current = existsSync(target) ? readFileSync(target, 'utf8') : ''
  if (current !== out) {
    stale++
    if (check) console.error(`[snippets] desatualizado: ${key}/snippet.generated.ts`)
    else {
      writeFileSync(target, out)
      console.log(`[snippets] ${key}: ${lines} linhas`)
    }
  }
}

if (check && stale > 0) {
  console.error('\nRode `npm run snippets` e commite os arquivos gerados.')
  process.exit(1)
}
if (!check) console.log(stale === 0 ? '[snippets] tudo atualizado' : `[snippets] ${stale} arquivo(s) gerado(s)`)
