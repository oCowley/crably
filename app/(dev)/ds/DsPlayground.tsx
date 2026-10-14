'use client'

import { useRef, useState } from 'react'
import { CreditCard, QrCode, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Select } from '@/components/ui/Select'
import { Sheet } from '@/components/ui/Sheet'
import { Tabs } from '@/components/ui/Tabs'
import { Textarea } from '@/components/ui/Textarea'
import { ToastProvider, useToast } from '@/components/ui/Toast'

function Playground() {
  const [modal, setModal] = useState(false)
  const [sheet, setSheet] = useState(false)
  const [tab, setTab] = useState<'todos' | 'abertos' | 'resolvidos'>('todos')
  const [pay, setPay] = useState<'pix' | 'card'>('pix')
  const trigger = useRef<HTMLButtonElement>(null)
  const { toast } = useToast()

  return (
    <section className="space-y-5">
      <div>
        <h2 className="type-h3 text-foreground">Modal, Sheet, Toast e Tabs</h2>
        <p className="type-body-sm text-muted mt-1">
          Modal parte do botão que o abriu; Sheet aceita drag-to-dismiss com projeção de momentum; Toast sai pelo mesmo caminho.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button ref={trigger} onClick={() => setModal(true)}>
          Abrir modal
        </Button>
        <Button variant="secondary" onClick={() => setSheet(true)}>
          Abrir sheet
        </Button>
        <Button variant="sticker" tone="sun" onClick={() => toast({ title: 'Pagamento confirmado', description: 'Seu projeto entrou na fila.', tone: 'success' })}>
          Toast success
        </Button>
        <Button variant="sticker" tone="cobalt" onClick={() => toast({ title: 'Deploy publicado', tone: 'cobalt', action: { label: 'Abrir', onClick: () => undefined } })}>
          Toast cobalt
        </Button>
        <Button variant="danger" onClick={() => toast({ title: 'Não foi possível salvar', description: 'Verifique sua conexão.', tone: 'danger' })}>
          Toast danger
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 [&>*]:min-w-0">
        <div className="space-y-4">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'todos', label: 'Todos', count: 12 },
              { value: 'abertos', label: 'Abertos', count: 3 },
              { value: 'resolvidos', label: 'Resolvidos', count: 9 },
            ]}
            aria-label="Filtro de tickets"
          />
          <Tabs
            value={pay}
            onChange={setPay}
            variant="pill"
            fill
            items={[
              { value: 'pix', label: 'PIX', icon: QrCode, sublabel: 'Confirmação imediata' },
              { value: 'card', label: 'Cartão', icon: CreditCard, sublabel: 'Até 3x sem juros' },
            ]}
            aria-label="Forma de pagamento"
          />
        </div>
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <Field label="Nome da empresa" hint="Como aparece no CNPJ." required>
            <Input placeholder="Clínica Vida Plena" iconLeft={Search} />
          </Field>
          <Field label="Senha" error="Mínimo de 8 caracteres.">
            <PasswordInput placeholder="••••••••" />
          </Field>
          <Field label="Prazo">
            <Select defaultValue="14">
              <option value="14">14 dias úteis</option>
              <option value="7">7 dias úteis (express)</option>
            </Select>
          </Field>
          <Field label="Briefing">
            <Textarea placeholder="Conte sobre o seu negócio" />
          </Field>
        </form>
      </div>

      <Modal
        open={modal}
        onClose={() => setModal(false)}
        originRef={trigger}
        title="Configurar pedido"
        description="O painel materializa a partir do botão que o abriu."
        footer={
          <>
            <Button variant="ghost" onClick={() => setModal(false)}>Cancelar</Button>
            <Button onClick={() => setModal(false)}>Confirmar</Button>
          </>
        }
      >
        <p className="type-body-sm text-secondary">
          Escape fecha, Tab fica preso, foco volta ao botão. Sob prefers-reduced-motion vira cross-fade.
        </p>
      </Modal>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Editar pedido" description="Arraste para fechar no mobile.">
        <div className="space-y-4">
          <Field label="URL de deploy">
            <Input mono placeholder="https://cliente.vercel.app" />
          </Field>
          <Field label="Notas internas">
            <Textarea />
          </Field>
        </div>
      </Sheet>
    </section>
  )
}

export default function DsPlayground() {
  return (
    <ToastProvider>
      <Playground />
    </ToastProvider>
  )
}
