'use client'

import { Bell, Lock, Palette, Shield, UserRound } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader } from '@/components/ui/Card'
import { Field } from '@/components/ui/Field'
import { Input } from '@/components/ui/Input'
import { PageHeader } from '@/components/ui/PageHeader'
import { Sticker } from '@/components/ui/Sticker'
import ThemeToggle from '@/components/ui/ThemeToggle'

const NOTIFICATIONS = [
  { label: 'Novo pedido recebido', description: 'Quando um cliente conclui um pagamento.' },
  { label: 'Ticket aberto', description: 'Quando um cliente abre um chamado.' },
  { label: 'Projeto entregue', description: 'Quando um dev marca um projeto como entregue.' },
]

function Soon() {
  return (
    <Sticker tone="sun" size="sm" tilt={-1}>
      Em breve
    </Sticker>
  )
}

/**
 * Configurações do admin/dev. Só o que funciona de verdade fica ativo
 * (tema); o resto aparece desabilitado e marcado como "Em breve".
 */
export default function ConfiguracoesPage() {
  const { profile } = useAuth()
  const roleLabel = profile?.role === 'developer' ? 'Desenvolvedor' : 'Administrador'

  return (
    <div className="space-y-8">
      <PageHeader title="Configurações" description="Seu perfil e as preferências do painel." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card as="section" padding="none" className="p-5" aria-labelledby="perfil-title">
          <CardHeader icon={UserRound} title={<span id="perfil-title">Perfil</span>} description="Informações da sua conta." action={<Soon />} />
          <div className="mt-5 flex items-center gap-4 border-b border-border pb-5">
            <Avatar name={profile?.name ?? 'Admin'} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{profile?.name ?? 'Sem nome'}</p>
              <p className="type-small truncate text-muted">{profile?.email}</p>
              <Badge tone={profile?.role === 'developer' ? 'cobalt' : 'brand'} size="sm" className="mt-1.5">
                {roleLabel}
              </Badge>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            <Field label="Nome completo" hint="A edição do perfil pelo painel ainda não está disponível.">
              <Input disabled value={profile?.name ?? ''} />
            </Field>
            <Field label="E-mail">
              <Input disabled value={profile?.email ?? ''} />
            </Field>
          </div>
        </Card>

        <div className="space-y-5">
          <Card as="section" padding="none" className="p-5" aria-labelledby="tema-title">
            <CardHeader icon={Palette} iconTone="cobalt" title={<span id="tema-title">Aparência</span>} description="Escolha entre o tema claro e o escuro." action={<ThemeToggle />} />
          </Card>

          <Card as="section" padding="none" className="p-5" aria-labelledby="senha-title">
            <CardHeader icon={Lock} iconTone="neutral" title={<span id="senha-title">Segurança</span>} description="Troca de senha pelo painel." action={<Soon />} />
            <div className="mt-5 space-y-3">
              <Field label="Senha atual">
                <Input type="password" disabled placeholder="••••••••" />
              </Field>
              <Field label="Nova senha">
                <Input type="password" disabled placeholder="••••••••" />
              </Field>
              <Button variant="secondary" disabled>
                Atualizar senha
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Card as="section" padding="none" className="p-5" aria-labelledby="notif-title">
        <CardHeader icon={Bell} iconTone="sun" title={<span id="notif-title">Notificações</span>} description="Alertas por e-mail para a equipe." action={<Soon />} />
        <ul className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {NOTIFICATIONS.map((item) => (
            <li key={item.label} className="flex items-start justify-between gap-3 rounded-xl border border-border bg-elevated p-3.5 opacity-70">
              <div>
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="type-small mt-0.5 text-muted">{item.description}</p>
              </div>
              <span className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-border-strong" role="switch" aria-checked="false" aria-disabled="true" aria-label={item.label}>
                <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-surface" />
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Card as="section" padding="none" className="flex flex-wrap items-center justify-between gap-4 p-5 border-danger/20" aria-labelledby="risco-title">
        <div className="flex items-start gap-3">
          <Shield size={18} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
          <div>
            <p id="risco-title" className="text-sm font-semibold text-foreground">
              Desativar conta
            </p>
            <p className="type-small mt-1 text-muted">Pedidos de desativação passam pelo suporte por enquanto.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Soon />
          <Button variant="outline" disabled>
            Solicitar desativação
          </Button>
        </div>
      </Card>
    </div>
  )
}
