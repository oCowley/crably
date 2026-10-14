# Architecture

## Pages

Public (`app/(public)`, static, `Header`/`Footer` no layout do grupo):

* `/` landing (Hero, Ticker, Vantagens, Modelos com demos, Como funciona, Comparação, Avaliações, Sobre, FAQ, CTA)
* `/products` catálogo, `/products/[slug]` produto (server, ISR 600s, `generateMetadata`, JSON-LD)
* `/privacidade`, `/termos`, `sitemap.xml`, `robots.txt`

Auth (`app/(auth)`): `/login` (`?mode=register`).

Customer (`app/(customer)/dashboard`, `AuthGuard` + `CartProvider` + `AppShell`):

* `/dashboard/projetos` e `/dashboard/projetos/[id]` (fluxo de etapas)
* `/dashboard/contratar`, `/dashboard/carrinho` (PIX transparente ou cartão via Asaas)
* `/dashboard/tickets`, `/dashboard/configuracoes`
* `/orders/[id]` é legado, sem link na navegação

Admin (`app/(admin)/admin`, `AuthGuard` + `PresenceTracker` + `AppShell`; itens só-admin são filtrados na nav, não nas rotas):

* `/admin` dashboard, `/admin/pedidos`, `/admin/clientes`, `/admin/tickets`, `/admin/devs`, `/admin/templates` (sites)
* `/admin/agendamentos`, `/admin/meus-pedidos` (dev), `/admin/configuracoes`

Dev only (`app/(dev)/ds`, `notFound()` em produção): `/ds`, `/ds/app`, `/ds/admin` (pré-visualizações com dados de exemplo).

## Code map

* `components/ui/` primitivos do design system (ver `DESIGN_SYSTEM.md`)
* `components/shell/` shell das áreas logadas; `components/projects/`, `components/dashboard/`, `components/tickets/`, `components/admin/`, `components/charts/`, `components/product/` compostos por área
* `components/demos/` demos interativos por tipo de site (snippets gerados por `scripts/gen-demo-snippets.mjs` no `prebuild`)
* `components/sections/`, `components/hero/`, `components/catalog/`, `components/layout/` página pública
* `lib/`: `status-styles` (tons por estado), `project-stages`, `pricing` (centavos) e `money` (reais), `dates`, `tickets`, `dev-steps`, `catalog`, `cta`, `motion`, `products.server` (leitura server com `firestore/lite`)
* `scripts/`: `check-tokens.mjs` (`npm run lint:tokens`), `gen-demo-snippets.mjs`, `optimize-images.mjs`
* `app/api/`: checkout (Asaas), confirm, webhook, `projetos/[id]/*` (briefing, slot, revision, domain)

## Main Flows

### Purchase

User → Product → Login → Contratar (configura o pedido) → Carrinho → Asaas (PIX no site ou cartão por redirect) → Order created → `/dashboard/projetos?success=true`

### Customer

Login → Projetos → etapas: briefing → agendamento do meet → meet confirmado → em desenvolvimento → revisão (opcional, paga) → domínio → entregue

### Admin

Pedidos (status interno + etapa do cliente + dev) → Agendamentos (confirma meet, conclui e inicia o desenvolvimento) → Dev em Meus pedidos (sub-etapas, preview, avança etapa)

## Status

Dois campos convivem no pedido:

* `projectStage` (o que o cliente vê): pending_payment, briefing, agendamento, meet_confirmado, em_desenvolvimento, em_revisao, aguardando_dominio, entregue
* `projectStatus` (interno/legado do admin): pending_payment, paid, queued, assigned, in_progress, review, delivered, completed

Dinheiro: `products.price` em centavos; `orders.price` e `CartItem` em reais. Ver `docs/FOLLOW-UPS.md` para as pendências de dados.
