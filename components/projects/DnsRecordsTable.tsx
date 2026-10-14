'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/Table'

export interface DnsRecord {
  type: string
  name: string
  value: string
  ttl: string
}

interface Props {
  records: DnsRecord[]
  onCopied?: (value: string) => void
}

/** Registros DNS com botão de copiar e feedback de 2 segundos. */
export function DnsRecordsTable({ records, onCopied }: Props) {
  const [copied, setCopied] = useState<string | null>(null)

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(value)
      onCopied?.(value)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      /* clipboard indisponível */
    }
  }

  return (
    <Table className="min-w-[440px]">
      <THead>
        <TR>
          <TH>Tipo</TH>
          <TH>Nome</TH>
          <TH>Valor</TH>
          <TH>TTL</TH>
          <TH>
            <span className="sr-only">Copiar</span>
          </TH>
        </TR>
      </THead>
      <TBody>
        {records.map((rec) => (
          <TR key={`${rec.type}-${rec.name}`}>
            <TD className="font-mono text-xs font-bold text-cobalt">{rec.type}</TD>
            <TD className="font-mono text-xs text-secondary">{rec.name}</TD>
            <TD className="font-mono text-xs text-foreground">{rec.value}</TD>
            <TD className="text-xs text-muted">{rec.ttl}</TD>
            <TD className="text-right">
              <button
                type="button"
                onClick={() => copy(rec.value)}
                className="press inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
                aria-label={`Copiar ${rec.value}`}
              >
                {copied === rec.value ? <Check size={13} className="text-success" aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              </button>
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  )
}

export default DnsRecordsTable
