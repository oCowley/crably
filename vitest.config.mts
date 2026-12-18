import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  resolve: {
    alias: [
      // `server-only` lança fora do bundler do Next; nos testes não há cliente para proteger
      { find: 'server-only', replacement: path('./tests/helpers/empty.ts') },
      { find: /^@\//, replacement: path('./') },
    ],
  },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', restoreMocks: true },
})
