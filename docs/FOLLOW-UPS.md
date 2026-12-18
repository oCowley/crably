# Follow-ups (fora do escopo do redesign v3)

Encontrados durante o redesign (out/2026). Nenhum foi alterado em silêncio: o visual foi migrado mantendo as leituras, escritas e chamadas de API como estavam. Ordem sugerida de prioridade.

## Segurança

- **F1** Developers acessam todas as rotas `/admin/*`: só a nav esconde os itens (`roles` em `nav.admin.ts`), o `AuthGuard` não diferencia admin de developer.

## Dados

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

- `rateLimits` (limite de tentativas) grava `expiresAt`: ligar uma política de TTL do Firestore nesse campo apaga os contadores velhos sozinha.
- `npm audit` ainda lista itens que só saem com versão maior: `firebase` 13 (grpc-js) e `firebase-admin` 14 (uuid, google-gax).
- `next.config.ts` libera `api.dicebear.com`, `randomuser.me` e `lh3.googleusercontent.com` em `images.remotePatterns` sem uso no código.
- Credenciais de teste (customer, admin, developer) para QA autenticado: enquanto não existirem, use `/ds/app` e `/ds/admin`.

## Resolvidos em dez/2026

- **S1** rotas `/api/projetos/*` exigem login, dono, pagamento confirmado e etapa certa (`requirePaidOrder`).
- **F2, F3, F5** pagamento, etapa e status do pedido são lidos só por `lib/order-status.ts`; o checkout grava `productId`, `paymentStatus` e `projectStage`.
