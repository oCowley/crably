'use client'

import { CreditCard } from 'lucide-react'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { cardBrand, maskCardNumber, maskExpiry, type CardFields, type FieldErrors } from '@/lib/card'
import { MAX_INSTALLMENTS } from '@/lib/constants'
import { formatBRL } from '@/lib/money'
import { installmentOptions } from '@/lib/order-pricing'

interface Props {
  value: CardFields
  onChange: (next: CardFields) => void
  installments: number
  onInstallmentsChange: (n: number) => void
  total: number
  errors: FieldErrors<CardFields>
  disabled?: boolean
}

/**
 * Dados do cartão digitados na tela da Crably. Ficam só no estado do React até o
 * envio (HTTPS) para a rota de checkout, que repassa ao Asaas; nada é salvo.
 */
export function CardPaymentForm({ value, onChange, installments, onInstallmentsChange, total, errors, disabled }: Props) {
  const brand = cardBrand(value.number)
  const set = (patch: Partial<CardFields>) => onChange({ ...value, ...patch })

  return (
    <fieldset className="space-y-3" disabled={disabled}>
      <legend className="sr-only">Dados do cartão</legend>

      <Field label="Número do cartão" error={errors.number} required>
        <Input
          value={value.number}
          onChange={(e) => set({ number: maskCardNumber(e.target.value) })}
          inputMode="numeric"
          autoComplete="cc-number"
          placeholder="0000 0000 0000 0000"
          iconLeft={CreditCard}
          trailing={brand ? <span className="font-mono text-[11px] font-bold uppercase text-muted">{brand}</span> : undefined}
          mono
        />
      </Field>

      <Field label="Nome impresso no cartão" error={errors.holderName} required>
        <Input
          value={value.holderName}
          onChange={(e) => set({ holderName: e.target.value.toUpperCase() })}
          autoComplete="cc-name"
          placeholder="COMO ESTÁ NO CARTÃO"
          className="uppercase"
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Validade" error={errors.expiry} required>
          <Input
            value={value.expiry}
            onChange={(e) => set({ expiry: maskExpiry(e.target.value) })}
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM/AA"
            mono
          />
        </Field>
        <Field label="CVV" error={errors.ccv} required>
          <Input
            value={value.ccv}
            onChange={(e) => set({ ccv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            inputMode="numeric"
            autoComplete="cc-csc"
            placeholder="123"
            type="password"
            mono
          />
        </Field>
      </div>

      <Field label="Parcelas">
        <Select value={installments} onChange={(e) => onInstallmentsChange(Number(e.target.value))}>
          {installmentOptions(total, MAX_INSTALLMENTS).map(({ n, value: v }) => (
            <option key={n} value={n}>
              {n === 1 ? `À vista: ${formatBRL(v)}` : `${n}x de ${formatBRL(v)} sem juros`}
            </option>
          ))}
        </Select>
      </Field>
    </fieldset>
  )
}

export default CardPaymentForm
