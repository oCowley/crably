/** Número de WhatsApp (E.164 sem +). NEXT_PUBLIC_WHATSAPP sobrescreve em produção. */
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP ?? '555198288884'

/** Formato para exibição ao usuário. */
export const WHATSAPP_DISPLAY = '+55 51 9828-8884'

/** Mensagem que já vem digitada quando o cliente abre a conversa. */
export const WHATSAPP_DEFAULT_MESSAGE =
  'Olá! Vim pelo site da Crably e quero saber mais sobre os modelos de site.'

/** Monta o link do WhatsApp com a mensagem pré-preenchida. */
export const whatsappUrl = (message: string = WHATSAPP_DEFAULT_MESSAGE) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

export const WHATSAPP_URL = whatsappUrl()

/**
 * Máximo de parcelas no cartão (checkout do Asaas). Sem juros para o cliente —
 * a taxa do parcelamento fica com a Crably. Os termos de uso citam este limite.
 */
export const MAX_INSTALLMENTS = 3

/** Desconto da primeira compra, em porcentagem. Única fonte para landing, catálogo e checkout. */
export const DISCOUNT_PCT = 15

/** Revisão opcional do projeto (meet + ajustes + 5 dias úteis), em REAIS. Cobrada no servidor. */
export const REVISION_PRICE = 297
