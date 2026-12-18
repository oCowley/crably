/**
 * Identificação da empresa, obrigatória em site que vende (Decreto 7.962/2013, art. 2º):
 * razão social, CNPJ e endereço físico. Enquanto algum campo estiver vazio, o rodapé,
 * os termos e a política não mostram a linha.
 */
export const COMPANY = {
  legalName: '',
  cnpj: '',
  address: '',
}

export function companyLine({ legalName, cnpj, address }: typeof COMPANY = COMPANY): string | null {
  if (![legalName, cnpj, address].every((v) => v.trim())) return null
  return `${legalName}, CNPJ ${cnpj}. ${address}.`
}
