# Crably Design System v3: "Deep Space Orange: Signal"

Base tech escura com grid técnico e glass em duas camadas, pontuada por **stickers neo-brutais** (bordas ink, sombra dura, cores chapadas) que marcam o que importa: preço, desconto, etapa, número. Vivo e colorido sem poluir: cada cor tem um papel, cada componente usa uma cor de acento.

Fonte de verdade: `app/globals.css` (tokens e utilities) e `components/ui/*`. Showcase local: `/ds` (404 em produção).

---

## 1. Papéis de cor

| Papel | Token | Uso | Nunca |
|---|---|---|---|
| **brand** (laranja) | `--brand` `#FF570E`, `--brand-ink` (texto pequeno no light), `--on-brand` | Ação: CTAs primários, links, nav ativa, etapa atual | Como sticker informativo, como fundo de seção |
| **cobalt** (azul) | `--cobalt`, `--cobalt-fill`, `--on-cobalt` | Tech, dados, estado ao vivo, dev, deploy, DNS, "nossa vez" no projeto | Em CTAs |
| **sun** (amarelo) | `--sun` (fill, texto `--ink-fixed`), `--sun-text` | Dinheiro, desconto, preço, atenção, "novo", countdown, "sua vez" no projeto | Como texto sobre branco (use `--sun-text`) |
| **success / warning / danger** | `--success` `--warning` `--danger` | Estado final, bloqueio/pagamento pendente, erro | Como decoração |
| **ink / paper** | `--ink` (inverte por tema), `--ink-fixed`, `--paper-fixed` | Borda e sombra de sticker; texto sobre sun; mat do QR Code | Paleta crua `black`/`white` |

Regras:
- **Uma cor de acento por componente.** Um card com sticker sun não ganha ícone cobalt.
- **Etapas do projeto:** sun = sua vez (cliente), cobalt = nossa vez (Crably), success = concluído, warning = bloqueado. Mapas em `lib/status-styles.ts` (`PROJECT_STAGE_TONE`, `stageTone()`).
- Sem roxo, sem `#000`/`#fff` puros, sombras tingidas no light (`rgba(40,20,5,…)`).
- Paleta crua do Tailwind (`green-500`, `bg-black/75`, `text-white`…) é proibida. Gate: `npm run lint:tokens`. Exceções precisam do marcador `ds-allow` na linha (overlay sobre foto, QR mat).

Contraste (AA): brand sobre branco é 3.17:1, por isso `--on-brand` branco só em botões ≥ 14px semibold e `--brand-ink` para texto pequeno. Cobalt 6.4:1, sun-text 6.4:1, success 4.5:1+, danger 4.6:1 (light).

## 2. Superfícies

| Classe | Quando | Nunca |
|---|---|---|
| `.bento-card` / `<Card variant="bento">` | Card padrão de conteúdo | Empilhar cards dentro de cards |
| `.glass-1` | Chrome leve: cápsula do header, toolbars, chips sobre imagem | Dentro de outro glass-1 |
| `.glass-2` | Estrutural: sidebars, modais, sheets, drawers, barra do HudFrame no hero | Em cards de lista |
| `.sticker` | Acentos (seção 3) | Chrome estrutural |
| `.hud-frame` + `.hud-bar` / `<HudFrame>` | Janela de navegador para hero, demos e previews | Bolinhas coloridas de semáforo |

Fallbacks automáticos: `prefers-reduced-transparency`, `@supports not (backdrop-filter)` e `prefers-contrast: more` tornam o glass sólido. `forced-colors` remove a sombra do sticker.

Gotcha de build: declarar `-webkit-backdrop-filter` ANTES de `backdrop-filter`. O passe de CSS do Turbopack descarta a propriedade padrão quando ela aparece sozinha.

## 3. Stickers (neo-brutalismo em acentos)

`<Sticker tone size tilt icon>` ou classes `sticker sticker-{sun|cobalt|brand|ink|surface|success|danger} sticker-{sm|md|lg|xl}`.

- Borda 2px `--ink`, raio 4px, sombra dura `--shadow-sticker` (4px no light, 3px no dark, porque o ink claro pesa mais).
- Hover em `a`/`button`: sobe 2px e a sombra cresce. `:active`: afunda no offset com sombra zero, instantâneo; volta em spring.
- Onde entra: chips de desconto e preço, números de KPI (`StatCard`), badges de etapa forte, "novo"/"express", countdown, estados vazios, botões secundários (`Button variant="sticker"`), callouts (`sticker-xl`).
- Onde não entra: header, sidebar, modal, cards principais, tabelas.
- Densidade: no máximo **um sticker inclinado** (`tilt-l`/`tilt-r`) por região da tela.

## 4. Trava de forma (raios)

| Elemento | Raio |
|---|---|
| Chips, pills, avatares | 9999px |
| Stickers | 4px (`rounded-sticker`) |
| Botões, inputs, icon tiles | 14px (`rounded-xl`) |
| Cards, modais, popovers | 20px (`rounded-2xl`) |
| Painéis hero/CTA, sheets | 28px (`rounded-3xl`) |

Raio interno = raio externo menos o padding, mínimo 4px.

## 5. Tipografia

Geist (corpo), Space Grotesk 700 (`font-display`: títulos e wordmark), Fira Code (`font-mono`: labels, números técnicos, código).

| Utility | Tamanho | Leading | Tracking |
|---|---|---|---|
| `type-display` | clamp(2.75rem, 2rem + 4vw, 5.5rem) | 0.95 | -0.035em |
| `type-h1` | clamp(2.25rem, …, 3.5rem) | 1.02 | -0.03em |
| `type-h2` | clamp(1.75rem, …, 2.75rem) | 1.08 | -0.02em |
| `type-h3` | 1.25rem / 600 | 1.3 | -0.01em |
| `type-title` | 1rem / 600 | 1.4 | -0.005em |
| `type-body` / `type-body-sm` | 1rem / 0.875rem | 1.6 / 1.55 | 0 |
| `type-small` | 0.75rem | 1.5 | +0.005em |
| `type-label` | 0.6875rem mono uppercase | 1 | +0.12em |
| `type-kpi` | clamp(2rem, …, 3rem) display tabular | 1 | -0.03em |
| `type-mono` | 0.8125rem mono | 1.5 | +0.01em |

Tracking negativo cresce com o tamanho; mono labels têm tracking positivo. `text-wrap: balance` em display/h1/h2, `pretty` no corpo.

## 6. Motion

Política híbrida:
- **CSS por padrão.** Só `transform` e `opacity`. Utilities pareadas `motion-snappy` (300ms) / `motion-smooth` (450ms) / `motion-bouncy` (500ms, overshoot 5%) / `motion-exit` (200ms), cada uma com sua curva `linear()` de spring (fallback `cubic-bezier` fora do `@supports`). Nunca misturar duração de uma com easing de outra.
- **`motion` (motion/react) só em ilhas:** `Modal`, `Sheet`, `ToastViewport`, demos interativos, accordion de etapas, springs one-shot de sucesso, pill ativo da sidebar. Sempre `import * as m from 'motion/react-m'` dentro de `<MotionIsland>` (LazyMotion `domMax` + `strict` + `MotionConfig reducedMotion="user"`). Nunca `motion.div` (lint bloqueia). Nunca no root layout.
- Presets em `lib/motion.ts`: `springs.snappy|smooth|bouncy|exit`, `materialize` (glass entra com opacidade + escala + blur juntos e sai pelo mesmo caminho), `fadeOnly`, `projectDismiss(offset, velocity)`.

Princípios (Apple, traduzidos para a web):
1. Feedback no pointer-down (`.press`), não no release.
2. Spring criticamente amortecido por padrão; bounce só depois de momentum real (release de drag).
3. Animações interrompíveis: Sheet pode ser arrastado de volta enquanto fecha.
4. Entrada e saída pelo mesmo caminho; popovers e modais partem do gatilho (`originRef`).
5. Reduced motion = cross-fade, nunca "sem feedback".

Loops infinitos permitidos: aurora do hero, marquee do ticker, shimmer de skeleton, `Dot pulse` com estado real. Nada mais.

## 7. Componentes (`components/ui/`)

| Componente | Substitui |
|---|---|
| `Button` (`variant` primary/secondary/ghost/outline/danger/sticker, `size` sm..xl/icon, `tone`, `loading`, `iconLeft/Right`, `href`) | botões crus, `<Link><Button/></Link>` |
| `Badge` (pill suave), `Sticker` (acento), `StatusBadge` (`stage`/`status`/`tone`) | `.badge*`, mapas locais de cor |
| `Card` + `CardHeader` (`variant`, `accent`, `badge`, `spotlight`, `interactive`), `IconTile`, `Dot` | blocos `bento-card` manuais, tiles repetidos |
| `Modal`, `Sheet`, `Toast` (`ToastProvider` + `useToast`) | 16 modais `fixed inset-0`, toasts ad-hoc |
| `Skeleton` (+ `SkeletonTable`), `Spinner`, `EmptyState`, `PageHeader` | `animate-pulse` locais, `<h1>` manuais |
| `StatCard`, `Tabs` (CSS, sem motion), `ProgressSteps`, `ProjectStageStrip` | KPIs locais, chips de filtro, `StatusTimeline` |
| `Field`, `Input`, `Select`, `Textarea`, `PasswordInput` | `inputCls` locais |
| `Table`/`THead`/`TBody`/`TR`/`TH`/`TD` + `ResponsiveList` | `<table>` manuais |
| `Avatar`, `HudFrame`, `ThemeToggle`, `ScrollReveal` | avatares locais, barras de navegador falsas |
| `ConfirmModal` (`tone` danger/brand, `loading`, `error`) | confirmações `fixed inset-0` |

`cn()` (`lib/cn.ts`) para compor classes. `SpotlightTracker` (1 por layout) alimenta `card-spotlight`.

### Compostos por área

| Pasta | O que tem |
|---|---|
| `components/shell/` | `AppShell` (sidebar glass-2 recolhível, header glass-1 com breadcrumbs via `useCrumbs`, drawer mobile), `nav.customer.ts`/`nav.admin.ts`, `ShellSkeleton`/`PageSkeleton` |
| `components/projects/` | `OrderCard`, `PendingOrderRow`, `ProgressRing`, `StageFlow` (accordion motion) + `stages/*`, `StageSummary`, `DevProgress`, `DeployPreviewCard`, `DnsRecordsTable` |
| `components/dashboard/` | `CartButton`, `CartItemCard`, `OrderSummaryCard`, `PortfolioSheet`, `ConfigurarPedidoModal`, `PixPaymentModal` |
| `components/tickets/` | `TicketRow`, `NewTicketModal` (`mode` customer/admin), `TicketDetailModal` (`actions` para o admin) |
| `components/admin/` | `OrderViewModal`, `OrderEditSheet`, `ProductSheet`, `DevCard`, `SlotCard`, `DevOrderCard`, `types.ts` |
| `components/charts/` | `AreaChart` e `DistributionBars`, 100% em tokens (tema claro/escuro), com tabela oculta para leitores de tela |
| `components/product/` | `IframePreview` (site externo escalado dentro de `HudFrame`) |
| `components/demos/` | registry dos 6 demos por tipo de site, `DemoFrame`, `DemoModal`, `CodePanel`, primitives |

Regra de etapa (`lib/status-styles.ts`): **sun = sua vez** (briefing, agendamento, revisão, domínio), **cobalt = nossa vez** (meet confirmado, desenvolvimento, revisão paga), **success = entregue**, **warning = pagamento pendente**.

### Pré-visualizações (só fora de produção)

- `/ds`: todos os primitivos em todos os tons, modal/sheet/toast.
- `/ds/app`: shell do cliente com pedidos, fluxo de etapas, carrinho, tickets e todos os modais com dados de exemplo. `?hero=1` renderiza só a lista de projetos (fonte da captura do hero).
- `/ds/admin`: shell admin com dashboard, pedidos, devs, agenda, meus pedidos e tickets.

Use essas páginas para QA visual (Playwright) sem depender de credenciais.

## 8. Acessibilidade

- Foco visível: anel brand em `:focus-visible`. Modal/Sheet: focus trap, Escape, retorno de foco ao gatilho, `aria-modal`, `aria-labelledby`.
- Toasts em `aria-live="polite"`; erro em `role="alert"`.
- `Tabs`: `role="tablist"`, setas, Home/End. `ProjectStageStrip`: `aria-current="step"`.
- `color-scheme` por tema (inputs nativos, scrollbars).
- Contraste AA mínimo no corpo; ver tabela da seção 1.

## 9. Copy

pt-BR, sentence case. **Sem travessão (`—` ou `–`)**: use vírgula, ponto ou dois-pontos. Sem cadeias de `·`. Sem emoji na UI. Labels mono em caixa alta. Uma label por intenção de CTA (`lib/cta.ts`). Números com `tabular-nums`.

## 10. Faça / não faça

- Faça: token em tudo; um acento por componente; glass só em superfícies flutuantes; sticker para atenção; spring crítico; feedback no press.
- Não faça: paleta crua; `transition-all`; glass sobre glass; sticker em chrome; `motion.div`; loops decorativos; eyebrow em toda seção (máx. 1 a cada 3); 3 cards iguais em linha; UI falsa feita de divs.

## 11. Migração

Status: **concluída** (v3 em todo o sistema: landing, catálogo, demos, auth, área do cliente e admin). `npm run lint:tokens` está em zero e a trava `@theme { --color-*: initial }` está ativa em `globals.css`: classes da paleta crua do Tailwind (`red-500`, `zinc-800`, `bg-white`...) **não compilam mais**; use os tokens. O alias `.glass` foi removido (`glass-1`/`glass-2`).

Capturas do painel (`public/images/dashboard-{dark,light}.png`, 1600x1000) vêm de `/ds/app?hero=1` a 1440x900 @2x, passadas por `node scripts/optimize-images.mjs`. Refaça as duas quando o shell ou o `OrderCard` mudarem.

Pendências que não são visuais estão em `docs/FOLLOW-UPS.md`.
