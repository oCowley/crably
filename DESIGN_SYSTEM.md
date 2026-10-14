# Crably Design System v4: "Raw Signal"

Neo-brutalismo em versão dark tech para uma software house pequena: **preto + branco + laranja**, tipografia enorme, bordas de 2px, sombras duras, raio quase zero, rótulos mono e micro-animações físicas. O que importa é um bloco com borda; o que é ação é laranja.

Fonte de verdade: `app/globals.css` (tokens e utilities) e `components/ui/*`. Previews locais (404 em produção): `/ds`, `/ds/app`, `/ds/admin`. Histórico: v3 "Signal" (glass + stickers como acento) foi substituída em 2026-10-13; o spec da mudança está em `docs/superpowers/specs/2026-10-13-design-v4-brutal-tech.md`.

---

## 1. Papéis de cor

| Papel | Token | Uso | Nunca |
|---|---|---|---|
| **brand** (laranja) | `--brand` `#FF570E`, `--brand-ink` (texto pequeno), `--on-brand` (preto) | Ação e destaque: CTAs, nav ativa, etapa atual, sticker de desconto, faixa do ticker, bloco final | Texto pequeno sobre papel (use `--brand-ink`) |
| **ink / paper** | `--ink` (preto no claro, branco no escuro), `--ink-fixed`, `--paper-fixed` | Borda e sombra de tudo; bloco invertido; texto sobre laranja | Paleta crua `black`/`white` |
| **success / warning / danger** | `--success` `--warning` `--danger` | Estado real: concluído, pagamento pendente, erro | Decoração |
| **cobalt / sun** | `--cobalt*`, `--sun*` | Só no painel, como semântica de etapa: sun = sua vez (cliente), cobalt = nossa vez (Crably) | Qualquer coisa no site público; KPIs; ícones decorativos |

Regras:
- **Uma cor vibrante.** No site público só existem papel, tinta e laranja.
- **Preto sobre laranja** é o par brutal: `--on-brand` é preto (6.6:1). Nunca branco sobre laranja.
- A tinta inverte por tema: no escuro as bordas e sombras são brancas sobre preto absoluto (dark tech).
- Paleta crua do Tailwind não compila (`@theme { --color-*: initial }`). Gate: `npm run lint:tokens`.
- Dentro de `inverted` e `brand-block` os tokens trocam de lado; não use classes de cor fixa ali.

## 2. Superfícies

Toda superfície tem **borda de 2px de tinta**. Elevação é **sombra dura deslocada**, nunca difusa. Sem glass, sem blur, sem glow.

| Classe | Quando | Sombra |
|---|---|---|
| `.bento-card` / `<Card>` | Card padrão; levanta 2px no hover com a sombra crescendo | 4px → 6px |
| `.panel` / `<Card variant="panel">` | Modal, sheet, drawer, toast, card de preço | 8px |
| `.inverted` / `<Card variant="inverted">` | Tinta como fundo: suporte, garantia, blocos de destaque | 4px (tinta de fora) |
| `.brand-block` / `<Card variant="brand">` | Laranja chapado com texto e tinta pretos: preço fixo, CTA final | 4px |
| `.bar` | Header e toolbars: fundo sólido, 2px embaixo | nenhuma |
| `.inset` / `<Card variant="inset">` | Bloco rebaixado | nenhuma |
| `.hud-frame` + `.hud-bar` / `<HudFrame>` | Janela de navegador (hero, demos, previews): três quadrados, pill de endereço | 4px |
| `.sticker` | Acentos (seção 3) | 4px (2px no `sm`) |

Elementos técnicos (no máximo dois por região): `tech-grid` (fundo), `corner-frame` (cantoneiras, cor via `--corner-color`), `hatch` (hachura diagonal), `rule` (régua de 2px entre seções), `tech-index` (`01 / vantagens`), `eyebrow` (`// rótulo`), legendas `fig. 01`, cursor piscando (`cursor-blink`), barra de status mono no rodapé.

## 3. Stickers

`<Sticker tone size tilt icon>` ou classes `sticker sticker-{brand|ink|surface|success|danger|sun|cobalt} sticker-{sm|md|lg|xl}`.

- Borda 2px, raio 4px, sombra dura. Hover em link/botão: sobe 2px e a sombra cresce; `:active` afunda com sombra zero, instantâneo; volta em spring.
- No site público: `brand` (desconto, destaque), `ink` (números, tags), `surface` (prazo, condições). `sun`/`cobalt` só no painel.
- Densidade: no máximo **um sticker inclinado** (`tilt`) por região.
- `Button` usa a mesma física em todas as variantes: `primary` (laranja), `secondary` (papel), `outline` (vira tinta no hover), `danger`, `ghost` (sem borda), `sticker` + `tone`.

## 4. Trava de forma

| Elemento | Raio |
|---|---|
| Cards, painéis, modais, sheets, tabelas, imagens | 0 |
| Botões, inputs, stickers, badges, icon tiles, abas | 4px (`rounded-sticker`) |
| Avatar, dot | 9999px |

Os raios estão em `@theme` (não-inline), então `rounded-xl` e `rounded-2xl` resolvem para 4px e 0 em todo o app; dentro de `.demo-root` (os demos dos clientes) voltam a ser suaves.

## 5. Tipografia

Geist (corpo), Space Grotesk 700 (`font-display`: manchetes, títulos, números), Fira Code (`font-mono`: rótulos, índices, código).

| Utility | Tamanho | Leading | Tracking |
|---|---|---|---|
| `type-display` | clamp(3.25rem, 2rem + 6.5vw, 8rem) | 0.92 | -0.045em |
| `type-h1` | clamp(2.5rem, …, 4.5rem) | 0.98 | -0.035em |
| `type-h2` | clamp(2rem, …, 3.75rem) | 1.0 | -0.025em |
| `type-h3` | 1.375rem display 700 | 1.2 | -0.01em |
| `type-title` | 1rem / 700 | 1.4 | -0.005em |
| `type-body` / `type-body-sm` | 1rem / 0.875rem | 1.6 / 1.55 | 0 |
| `type-small` | 0.75rem | 1.5 | +0.005em |
| `type-label` | 0.6875rem mono uppercase 600 | 1 | +0.12em |
| `type-kpi` | clamp(2.25rem, …, 3.5rem) display tabular | 1 | -0.035em |
| `type-mono` | 0.8125rem mono | 1.5 | +0.01em |

Manchete do hero de ponta a ponta, uma palavra-chave em laranja. Rótulos de navegação em mono uppercase. Números sempre `tabular-nums`.

## 6. Motion

Política híbrida:
- **CSS por padrão.** Só `transform` e `opacity`. Utilities pareadas `motion-snappy` (300ms) / `motion-smooth` (450ms) / `motion-bouncy` (500ms) / `motion-exit` (200ms), cada uma com sua curva `linear()` de spring. Nunca misturar duração de uma com easing de outra.
- Micro-animações físicas: `.press` (afunda no pointer-down), levantar com sombra (`bento-card`, `sticker`, `lift`), `underline-sweep` (sublinhado que varre), `animate-stamp` (carimbo), `animate-sticker-in`, `cursor-blink`, marquee do ticker, stagger dos reveals.
- **`motion` só em ilhas:** `Modal`, `Sheet`, `ToastViewport`, demos, accordion de etapas, springs one-shot de sucesso, bloco ativo da sidebar. Sempre `import * as m from 'motion/react-m'` dentro de `<MotionIsland>`. Nunca `motion.div`.
- Presets em `lib/motion.ts`: `springs.*`, `materialize` (painel entra 4% maior e assenta, sem blur), `fadeOnly`, `projectDismiss`.
- Reduced motion = cross-fade; loops permitidos: marquee, shimmer de skeleton, `Dot pulse` com estado real, cursor do hero.

## 7. Componentes (`components/ui/`)

| Componente | Substitui |
|---|---|
| `Button` (`variant` primary/secondary/outline/danger/ghost/sticker, `size` sm..xl/icon, `tone`, `loading`, `iconLeft/Right`, `href`) | botões crus, `<Link><Button/></Link>` |
| `Badge` (quadrado), `Sticker` (acento), `StatusBadge` (`stage`/`status`/`tone`) | mapas locais de cor |
| `Card` + `CardHeader` (`variant` bento/panel/inset/inverted/brand, `accent`, `badge`, `index`, `interactive`), `IconTile` (chapado, `sticker`), `Dot` | blocos manuais, tiles repetidos |
| `Modal`, `Sheet`, `Toast` (`ToastProvider` + `useToast`), `ConfirmModal` | modais `fixed inset-0`, toasts ad-hoc |
| `Skeleton` (+ `SkeletonTable`), `Spinner`, `EmptyState` (hachura + sticker), `PageHeader` (régua + h1 grande) | `animate-pulse` locais, `<h1>` manuais |
| `StatCard` (KPI em sticker, tons brand/ink/neutral/success), `Tabs` (segmentado ou sublinhado, sem motion), `ProgressSteps`, `ProjectStageStrip` (nós quadrados) | KPIs locais, chips de filtro |
| `Field`, `Input`, `Select`, `Textarea`, `PasswordInput` (2px, foco laranja com sombra) | `inputCls` locais |
| `Table` (cabeçalho em tinta) + `ResponsiveList` | `<table>` manuais |
| `Avatar` (borda de tinta), `HudFrame`, `ThemeToggle` (sticker), `ScrollReveal` | avatares locais, barras de navegador falsas |
| `BrandMark` (caranguejo laranja sobre bloco de tinta fixo, sombra laranja; `sm`/`md`/`lg`/`xl`) | logo solto. O ícone é laranja: nunca sobre `bg-brand` |

`cn()` (`lib/cn.ts`) para compor classes.

### Compostos por área

| Pasta | O que tem |
|---|---|
| `components/shell/` | `AppShell` (sidebar e header sólidos com 2px, item ativo em bloco laranja, drawer mobile), `nav.customer.ts`/`nav.admin.ts`, `ShellSkeleton`/`PageSkeleton` |
| `components/projects/` | `OrderCard`, `PendingOrderRow`, `ProgressRing`, `StageFlow` (accordion motion) + `stages/*`, `StageSummary`, `DevProgress`, `DeployPreviewCard`, `DnsRecordsTable` |
| `components/dashboard/` | `CartButton`, `CartItemCard`, `OrderSummaryCard`, `PortfolioSheet`, `ConfigurarPedidoModal`, `PixPaymentModal` |
| `components/tickets/` | `TicketRow`, `NewTicketModal` (`mode` customer/admin), `TicketDetailModal` (`actions` para o admin) |
| `components/admin/` | `OrderViewModal`, `OrderEditSheet`, `ProductSheet`, `DevCard`, `SlotCard`, `DevOrderCard`, `types.ts` |
| `components/charts/` | `AreaChart` e `DistributionBars`, 100% em tokens, com tabela oculta para leitores de tela |
| `components/product/` | `IframePreview` (site externo escalado dentro de `HudFrame`) |
| `components/demos/` | registry dos 6 demos por tipo de site, `DemoFrame` (chrome cru, conteúdo em `demo-root`), `DemoModal`, `CodePanel`, primitives |
| `components/sections/`, `hero/`, `catalog/`, `layout/` | Landing e casca pública |
| `components/hero/crm/` | Dashboard financeiro de CRM fictício ("Vértice") do hero: `CrmDashboard`, `TrendChart`/`TrendTable`, `KpiTile`, `Funnel`, `DealsList`, `data.ts` |

### Exceção: o dashboard do hero

O hero mostra um dashboard financeiro de CRM fictício, interativo, como amostra do tipo de painel que entregamos. Ele simula o produto de um cliente, então **não segue o neo-brutalismo**: tem escopo próprio em `fx-root` (raios suaves, hairlines), mas **com as cores da Crably e acompanhando o tema do site**: no claro, papel `#F5F4F0` e cards brancos; no escuro (`.dark`), `#0A0A0A` e `#111111`; sempre com os textos neutros do site, o laranja da marca e o verde/vermelho de estado do tema ativo. A moldura em volta (`HudFrame`, cantoneiras, stickers) continua no v4.

- Cores validadas com o validador de dataviz contra o card de cada tema (`#FFFFFF` e `#111111`): `--fx-accent` é o laranja exato `#FF570E` (interface: seleção, logo, badges); `--fx-series` é a cor das marcas de dado (`#FF570E` no claro; `#F25A14` no escuro, o passo mais próximo dentro da banda de luminosidade, porque o `#FF570E` passa 0,008 do limite); `--fx-accent-text` é o brand-ink do site para texto pequeno; o funil usa uma rampa ordinal laranja (`--fx-stage-1..5`: `#FF9B76` a `#B24003` no claro, `#7F2B00` a `#FF570E` no escuro); período anterior em cinza (forma de ênfase, sem segundo matiz).
- Interações: período (7D/30D/90D/12M) filtra tudo abaixo; clicar num indicador troca a métrica do gráfico; crosshair com tooltip (mouse, toque e setas do teclado); legenda liga/desliga o período anterior; alternância gráfico/tabela; clicar num estágio do funil filtra os negócios; ordenação dos negócios.
- `data.ts` é determinístico (PRNG com semente, datas UTC fixas, formatação pt-BR manual, sem `Intl`/`Date.now`/`Math.sin`), para o HTML do servidor bater com o do cliente.
- Dentro de `fx-root`, use os tokens `--fx-*` (`bg-(--fx-card)`, `text-(--fx-muted)` etc.), nunca os do site.

Regra de etapa (`lib/status-styles.ts`): **sun = sua vez**, **cobalt = nossa vez**, **success = entregue**, **warning = pagamento pendente**.

### Pré-visualizações (só fora de produção)

- `/ds`: todos os primitivos em todos os tons, modal/sheet/toast.
- `/ds/app`: shell do cliente com pedidos, fluxo de etapas, carrinho, tickets e todos os modais com dados de exemplo. `?hero=1` renderiza só a lista de projetos (fonte da captura do hero).
- `/ds/admin`: shell admin com dashboard, pedidos, devs, agenda, meus pedidos e tickets.

Use essas páginas para QA visual (Playwright) sem depender de credenciais.

## 8. Acessibilidade

- Foco visível: contorno laranja de 2px em `:focus-visible`. Modal/Sheet: focus trap, Escape, retorno de foco ao gatilho, `aria-modal`, `aria-labelledby`.
- Toasts em `aria-live="polite"`; erro em `role="alert"`.
- `Tabs`: `role="tablist"`, setas, Home/End. `ProjectStageStrip`: `aria-current="step"`.
- `color-scheme` por tema (inputs nativos, scrollbars).
- Contraste AA no corpo; preto sobre laranja 6.6:1; `prefers-contrast: more` engrossa as bordas para 3px; `forced-colors` mantém bordas e remove sombras.

## 9. Copy

pt-BR, sentence case. **Sem travessão (`—` ou `–`)**: use vírgula, ponto ou dois-pontos. Sem cadeias de `·`. Sem emoji na UI. Rótulos mono em caixa alta. Uma label por intenção de CTA (`lib/cta.ts`). Números com `tabular-nums`. Elementos técnicos (`//`, `fig. 01`, `01 / seção`) só em mono.

## 10. Faça / não faça

- Faça: token em tudo; borda de 2px em toda superfície; sombra dura; uma cor vibrante; manchete enorme; um ou dois elementos técnicos por região; feedback no press.
- Não faça: paleta crua; `transition-all`; blur, glass ou glow; cantos arredondados em cards; cobalto ou amarelo fora da semântica de etapa; `motion.div`; loops decorativos; 3 cards iguais em linha (desloque um ou mude o fundo); UI falsa feita de divs.

## 11. Migração

Status: **v4 aplicada** em fundações, primitivos, shell, área do cliente, admin e site público. `npm run lint:tokens` em zero; trava `--color-*: initial` ativa.

Capturas do painel (`public/images/dashboard-{dark,light}.png`, 1600x1000) vêm de `/ds/app?hero=1` a 1440x900 @2x, passadas por `node scripts/optimize-images.mjs`. Refaça as duas quando o shell ou o `OrderCard` mudarem.

Pendências que não são visuais estão em `docs/FOLLOW-UPS.md`.
