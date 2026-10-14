# Follow-ups (fora do escopo do redesign v3)

Encontrados durante o redesign (out/2026). Nenhum foi alterado em silêncio: o visual foi migrado mantendo as leituras, escritas e chamadas de API como estavam. Ordem sugerida de prioridade.

## Segurança

- **S1** `app/api/projetos/[id]/{briefing,slot,revision,domain}` não checam auth nem ownership do pedido. Qualquer um com o id consegue escrever. Prioridade máxima.
- **F1** Developers acessam todas as rotas `/admin/*`: só a nav esconde os itens (`roles` em `nav.admin.ts`), o `AuthGuard` não diferencia admin de developer.

## Dados

- **F2** `admin/page.tsx` e `admin/pedidos` leem `projectStatus`, que o checkout nunca grava. Pedidos novos caem em `queued` por fallback de leitura.
- **F3** `app/api/checkout/route.ts` não grava `productId`, `paymentStatus` nem `projectStage`; pedidos não pagos aparecem em `briefing` no cliente.
- **F5** `admin/clientes` filtra `paymentStatus == 'paid'`, campo que não existe nos pedidos atuais: a lista de "com pedidos" fica vazia.
- **F9** Prazos divergem: o cliente vê dias corridos a partir de `createdAt` (`OrderCard`), o dev vê dias úteis a partir de `developmentStartedAt` (`DevOrderCard`, `DesenvolvimentoStage`). Escolher uma fórmula e um campo.
- **F10** Campos mortos `domainHost/domainUser/domainPass/domainNotes` ainda existem em pedidos antigos; a leitura foi removida de `meus-pedidos`.
- **F11** Ticket criado pelo admin não tem `description` nem `category` (o modal admin mantém o payload original). O detalhe esconde o bloco de mensagem quando vazio.
- **Unidade de dinheiro**: `products.price` em centavos, `orders.price` em reais. O admin agora exibe `order.price ?? product.price / 100`; o ideal é gravar sempre em uma unidade.

## Produto / UX

- **F4** `admin/pedidos` sem ordenação por coluna nem paginação (carrega tudo).
- **F6** `admin/devs` usa `MOCK_DEVS` com fotos do pravatar quando não há devs cadastrados (marcado com o sticker "Dados de exemplo").
- **F7** `admin/configuracoes` não tem handlers: perfil, senha, notificações e desativação estão desabilitados e marcados "Em breve" (só o tema funciona).
- **F8** `app/(customer)/orders/[id]` é uma rota órfã do fluxo antigo; não foi redesenhada.
- `IframePreview`/`PortfolioSheet`: sites que bloqueiam embed (CSP `frame-ancestors`) aparecem em branco; o `onError` do iframe não dispara nesses casos. Alternativa: screenshot server-side das referências.

## Infra

- `next.config.ts` libera `api.dicebear.com`, `randomuser.me` e `lh3.googleusercontent.com` em `images.remotePatterns` sem uso no código.
- Credenciais de teste (customer, admin, developer) para QA autenticado: enquanto não existirem, use `/ds/app` e `/ds/admin`.
