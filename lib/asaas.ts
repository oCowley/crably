function getApiKey(): string {
  const key = process.env.ASAAS_API_KEY
  // O Next expande "$var" em arquivos .env: sem escape, "$aact_..." vira string vazia.
  // No .env escreva ASAAS_API_KEY=\$aact_... (na Vercel, sem a barra).
  if (!key?.startsWith('$aact_')) {
    throw new Error('ASAAS_API_KEY ausente ou inválida — no .env, escape o "$" inicial (\\$aact_...)')
  }
  return key
}

/** Chaves de sandbox começam com $aact_hmlg_; as de produção com $aact_prod_. */
function getBaseUrl(key: string): string {
  return key.startsWith('$aact_hmlg_')
    ? 'https://api-sandbox.asaas.com/v3'
    : 'https://api.asaas.com/v3'
}

/**
 * Erro devolvido pela API do Asaas. `message` é técnico (vai para o log);
 * `description` é o texto do próprio Asaas, em português, seguro para exibir ao cliente.
 */
export class AsaasError extends Error {
  readonly description?: string
  /** Status HTTP da resposta do Asaas (400 = dados recusados, ex.: cartão negado). */
  readonly status?: number

  constructor(message: string, description?: string, status?: number) {
    super(message)
    this.name = 'AsaasError'
    this.description = description
    this.status = status
  }
}

// Nunca registrar `body` em log: na cobrança de cartão ele contém os dados do cartão.
async function request<T>(method: string, path: string, body?: unknown, timeoutMs = 30_000): Promise<T> {
  const apiKey = getApiKey()
  const res = await fetch(`${getBaseUrl(apiKey)}${path}`, {
    method,
    headers: {
      access_token: apiKey,
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(timeoutMs),
  })

  const text = await res.text()
  let json: Record<string, unknown>

  try {
    json = JSON.parse(text)
  } catch {
    throw new Error(`Asaas: resposta inválida (${res.status}): ${text.slice(0, 200)}`)
  }

  if (!res.ok) {
    const errors = Array.isArray(json.errors)
      ? (json.errors as { description?: string }[])
          .map((e) => e.description)
          .filter(Boolean)
          .join('; ')
      : undefined
    throw new AsaasError(
      `Asaas [${res.status}] ${method} ${path}: ${errors || text.slice(0, 200)}`,
      errors || undefined,
      res.status
    )
  }

  return json as T
}

/**
 * O Asaas exige URLs de callback públicas em https — rejeita http://localhost.
 * Em dev, os redirects pós-pagamento caem no site publicado; para confirmar
 * um pagamento em localhost use o botão "verificar pagamento" em /dashboard/projetos.
 */
export function getCallbackBaseUrl(): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || ''
  if (appUrl.startsWith('https://')) return appUrl.replace(/\/$/, '')
  // O domínio raiz (sem www) não tem registro DNS — só o www aponta para a Vercel
  return 'https://www.crably.com.br'
}

// --- Checkouts ---

export interface AsaasCheckoutItem {
  name: string // máx. 30 chars (truncado abaixo)
  description?: string // máx. 150 chars
  quantity: number
  value: number // em REAIS (não centavos)
  externalReference?: string
}

interface AsaasCustomerData {
  name?: string
  cpfCnpj?: string
  email?: string
  phone?: string
}

interface AsaasCheckoutOptions {
  items: AsaasCheckoutItem[]
  successUrl: string
  cancelUrl: string
  expiredUrl?: string
  externalReference?: string // máx. 200 chars
  customerData?: AsaasCustomerData
  billingTypes?: ('PIX' | 'CREDIT_CARD')[]
  /** > 1 libera o parcelamento no cartão (o cliente escolhe à vista ou de 2 até N vezes). Máx. 21. */
  maxInstallments?: number
}

export interface AsaasCheckout {
  id: string
  link: string
  status: 'ACTIVE' | 'CANCELED' | 'EXPIRED' | 'PAID'
  externalReference?: string | null
}

export async function createCheckout(options: AsaasCheckoutOptions): Promise<AsaasCheckout> {
  const billingTypes = options.billingTypes ?? ['PIX', 'CREDIT_CARD']
  const installments = Math.min(Math.max(options.maxInstallments ?? 1, 1), 21)

  const post = (billing: string[], maxInstallments: number) =>
    request<AsaasCheckout>('POST', '/checkouts', {
      billingTypes: billing,
      // DETACHED = à vista; INSTALLMENT = parcelado (exige o objeto installment)
      chargeTypes: maxInstallments > 1 ? ['DETACHED', 'INSTALLMENT'] : ['DETACHED'],
      ...(maxInstallments > 1 ? { installment: { maxInstallmentCount: maxInstallments } } : {}),
      minutesToExpire: 60,
      items: options.items.map((item) => ({
        ...item,
        name: item.name.slice(0, 30),
        ...(item.description ? { description: item.description.slice(0, 150) } : {}),
      })),
      callback: {
        successUrl: options.successUrl,
        cancelUrl: options.cancelUrl,
        ...(options.expiredUrl ? { expiredUrl: options.expiredUrl } : {}),
      },
      ...(options.externalReference ? { externalReference: options.externalReference } : {}),
      ...(options.customerData ? { customerData: options.customerData } : {}),
    })

  try {
    return await post(billingTypes, installments)
  } catch (err) {
    const msg = err instanceof Error ? err.message : ''
    const wantsPix = billingTypes.includes('PIX')

    // Conta sem chave Pix cadastrada não pode gerar cobrança PIX: cai para cartão.
    if (wantsPix && msg.includes('chave Pix')) {
      console.warn('[asaas] Conta sem chave Pix — checkout criado só com cartão. Cadastre uma chave Pix no painel do Asaas.')
      return post(['CREDIT_CARD'], installments)
    }

    // A doc do Asaas só garante parcelamento com CREDIT_CARD sozinho. Se recusar
    // PIX + parcelamento no mesmo checkout, mantém o PIX e cobra à vista.
    if (wantsPix && installments > 1) {
      console.warn('[asaas] Checkout PIX + parcelamento recusado — criando à vista:', msg)
      return post(billingTypes, 1)
    }

    throw err
  }
}

// --- Customers ---

interface AsaasCustomer {
  id: string
  name: string
  cpfCnpj: string
}

/** Busca customer pelo CPF/CNPJ; cria se não existir. */
export async function getOrCreateCustomer(
  name: string,
  cpfCnpj: string,
  email?: string
): Promise<AsaasCustomer> {
  const existing = await request<{ data: AsaasCustomer[] }>(
    'GET',
    `/customers?cpfCnpj=${encodeURIComponent(cpfCnpj)}&limit=1`
  )
  if (existing.data.length > 0) return existing.data[0]

  return request<AsaasCustomer>('POST', '/customers', {
    name,
    cpfCnpj,
    ...(email ? { email } : {}),
  })
}

// --- Payments ---

export interface AsaasPayment {
  id: string
  status: string
  value: number
  checkoutSession: string | null
  /** Id do parcelamento, quando a cobrança é parcelada. */
  installment?: string | null
}

const PAID_STATUSES = ['RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH']

/** Cria cobrança PIX avulsa (checkout transparente — QR Code exibido no nosso site). */
export async function createPixPayment(options: {
  customerId: string
  value: number // em REAIS
  description?: string
  externalReference?: string
}): Promise<AsaasPayment> {
  // dueDate = amanhã para não expirar no fuso do fim do dia
  const due = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  return request<AsaasPayment>('POST', '/payments', {
    customer: options.customerId,
    billingType: 'PIX',
    value: options.value,
    dueDate: due,
    ...(options.description ? { description: options.description.slice(0, 500) } : {}),
    ...(options.externalReference ? { externalReference: options.externalReference } : {}),
  })
}

// --- Cartão de crédito (checkout transparente: dados digitados na tela da Crably) ---

export interface CreditCardInput {
  holderName: string
  number: string
  expiryMonth: string
  expiryYear: string
  ccv: string
}

export interface CreditCardHolderInfo {
  name: string
  email: string
  cpfCnpj: string
  postalCode: string
  addressNumber: string
  phone: string
  mobilePhone: string
}

export const CARD_PAID_STATUSES = ['CONFIRMED', 'RECEIVED']

/**
 * Cobra o cartão na hora (síncrono). Aprovado → status CONFIRMED; em análise
 * antifraude → PENDING/AWAITING_RISK_ANALYSIS (o webhook conclui); recusado →
 * AsaasError 400 e nada é cobrado. Timeout de 60s, como recomenda o Asaas.
 */
export async function createCardPayment(options: {
  customerId: string
  value: number // total em REAIS
  installments: number
  description?: string
  externalReference?: string
  card: CreditCardInput
  holder: CreditCardHolderInfo
  remoteIp: string
}): Promise<AsaasPayment> {
  const today = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10) // data em Brasília
  const amount =
    options.installments > 1
      ? { installmentCount: options.installments, totalValue: options.value }
      : { value: options.value }
  return request<AsaasPayment>(
    'POST',
    '/payments',
    {
      customer: options.customerId,
      billingType: 'CREDIT_CARD',
      dueDate: today,
      ...amount,
      ...(options.description ? { description: options.description.slice(0, 500) } : {}),
      ...(options.externalReference ? { externalReference: options.externalReference } : {}),
      creditCard: options.card,
      creditCardHolderInfo: options.holder,
      remoteIp: options.remoteIp,
    },
    60_000
  )
}

export interface AsaasPixQrCode {
  encodedImage: string // PNG em base64
  payload: string // copia-e-cola
  expirationDate: string
}

export async function getPixQrCode(paymentId: string): Promise<AsaasPixQrCode> {
  return request<AsaasPixQrCode>('GET', `/payments/${encodeURIComponent(paymentId)}/pixQrCode`)
}

/** Verifica se uma cobrança avulsa (pay_...) foi paga. */
export async function isPaymentPaid(paymentId: string): Promise<boolean> {
  const res = await request<{ status: string }>(
    'GET',
    `/payments/${encodeURIComponent(paymentId)}/status`
  )
  return PAID_STATUSES.includes(res.status)
}

/** Verifica se a sessão de checkout gerou algum pagamento confirmado/recebido. */
export async function isCheckoutPaid(checkoutId: string): Promise<boolean> {
  const res = await request<{ data: AsaasPayment[] }>(
    'GET',
    `/payments?checkoutSession=${encodeURIComponent(checkoutId)}&limit=100`
  )
  // Refiltra localmente: se a API ignorar o parâmetro, não podemos confirmar por engano
  return res.data.some(
    (p) => p.checkoutSession === checkoutId && PAID_STATUSES.includes(p.status)
  )
}
