import 'server-only'

/**
 * E-mail transacional pela API do Resend. Nunca lança: falha de e-mail não pode
 * derrubar um pagamento. Sem RESEND_API_KEY (dev, ou antes de configurar) só avisa no log.
 */
export interface Email {
  to: string
  subject: string
  intro: string
  details?: [label: string, value: string][]
  /** Texto livre escrito pelo cliente. */
  quote?: string
  cta?: { label: string; url: string }
  replyTo?: string
}

const DEFAULT_FROM = 'Crably <nao-responda@crably.com.br>'

/** Caixa que recebe os avisos internos e as respostas dos clientes. */
export const teamEmail = () => process.env.TEAM_EMAIL || 'contato@crably.com.br'

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function renderHtml({ intro, details = [], quote, cta }: Email): string {
  const rows = details
    .map(([label, value]) => `<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0;font-weight:600">${escapeHtml(value)}</td></tr>`)
    .join('')
  return [
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a;max-width:560px">',
    `<p>${escapeHtml(intro)}</p>`,
    rows && `<table style="border-collapse:collapse;font-size:14px">${rows}</table>`,
    quote && `<blockquote style="margin:16px 0;padding:12px 16px;border-left:3px solid #ff6a1a;background:#f7f5f2;white-space:pre-wrap">${escapeHtml(quote)}</blockquote>`,
    cta && `<p style="margin:24px 0"><a href="${escapeHtml(cta.url)}" style="background:#ff6a1a;color:#1a1a1a;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700">${escapeHtml(cta.label)}</a></p>`,
    '<p style="color:#6b6b6b;font-size:13px">Crably, sites prontos para o seu negócio.</p></div>',
  ]
    .filter(Boolean)
    .join('')
}

function renderText({ intro, details = [], quote, cta }: Email): string {
  return [intro, details.map(([label, value]) => `${label}: ${value}`).join('\n'), quote, cta && `${cta.label}: ${cta.url}`].filter(Boolean).join('\n\n')
}

export async function sendEmail(email: Email): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn('[email] RESEND_API_KEY não configurada, e-mail não enviado:', email.subject)
    return false
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_FROM,
        to: email.to,
        subject: email.subject.replace(/\s+/g, ' ').slice(0, 150),
        html: renderHtml(email),
        text: renderText(email),
        reply_to: email.replyTo || teamEmail(),
      }),
      signal: AbortSignal.timeout(5_000),
    })
    if (res.ok) return true
    console.error(`[email] Resend respondeu ${res.status}:`, (await res.text()).slice(0, 200))
  } catch (err) {
    console.error('[email] falha no envio:', err instanceof Error ? err.message : err)
  }
  return false
}
