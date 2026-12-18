import { expect, test } from 'vitest'
import { companyLine } from '@/lib/company'

const full = { legalName: 'Exemplo Ltda', cnpj: '00.000.000/0001-00', address: 'Rua Um, 10, Porto Alegre/RS' }

test('identificação completa aparece em uma linha', () => {
  expect(companyLine(full)).toBe('Exemplo Ltda, CNPJ 00.000.000/0001-00. Rua Um, 10, Porto Alegre/RS.')
})

test('com dado faltando, nada é exibido pela metade', () => {
  expect(companyLine({ ...full, cnpj: '' })).toBeNull()
  expect(companyLine({ ...full, address: ' ' })).toBeNull()
})
