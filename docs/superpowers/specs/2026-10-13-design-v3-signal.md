# Plano: Design System v3 "Signal" + redesign completo da Crably

## Contexto

A Crably (repo `cowly`) vende sites prontos com preço fixo. O visual atual ("Deep Space Orange v2") é monocromático + laranja, CSS-first, sem lib de animação. O usuário quer o sistema **mais vivo e colorido sem poluir**, com **neo-brutalismo em acentos** para chamar atenção, **glassmorphism** em algumas superfícies, **animações fluidas** e, principalmente, **substituir os dashboards mockados (PNG) por demos reais, interativos e com código demonstrativo** que sirvam de amostra para futuros clientes.

Decisões já tomadas pelo usuário (não rediscutir):

| Tema | Decisão |
|---|---|
| Motor de animação | Híbrido: `motion` (motion/react) só em ilhas client; resto em CSS com easings `linear()` de spring. Landing continua `force-static`. |
| Paleta | Laranja `#FF570E` = única cor de AÇÃO. Novos acentos: **cobalto** (tech/dados/ao vivo/dev) e **amarelo** (atenção/preço/desconto/novo). |
| Neo-brutalismo | Só acentos "sticker": chips de desconto, tags de preço, números de KPI, badges de etapa, estados vazios, botões secundários, callouts. Cards principais, header, sidebars e modais ficam glass/bento. |
| Demo interativo | Um demo por tipo de site, na seção Modelos e na página do produto, com toggle "Ver código". Hero mantém imagem, mas **nova, do produto real** (screenshot do dashboard redesenhado). |

Fusão das duas skills pedidas:
- **apple-design** entra como regras de motion e materiais: feedback no pointer-down, springs criticamente amortecidos por padrão (bounce só após momentum), animações interrompíveis, entrada e saída pelo mesmo caminho, popovers ancorados ao gatilho, glass em duas camadas (leve para chrome, pesado para estrutura), tracking tipográfico por tamanho, reduced-motion = cross-fade.
- **design-taste-frontend** entra como anti-slop: hero com no máximo 4 elementos de texto, no máximo 1 eyebrow a cada 3 seções, zero travessões no copy, zero UI falsa feita de divs, sem 3 cards iguais, 1 marquee por página, famílias de layout variadas, um label por intenção de CTA, trava de forma (raios) e de cor (uma cor de acento por componente).

Trabalho pendente no repo: 15 arquivos modificados + `lib/fulfillment.ts` (integração Asaas) sem commit. Precisa ser commitado antes (Fase 0).

---

## Diagnóstico (o que a exploração encontrou)

**Fundações** (`app/globals.css`, 843 linhas): tokens em `:root`/`.dark` + `@theme inline`; dark por padrão via classe `.dark` e `ThemeProvider` próprio; 1 primitivo de glass (`.glass`); ~25 utilities (bento-card, eyebrow, tech-grid, beam-track, card-spotlight não rastreia o ponteiro, border-gradient, etc.); utilities legadas "Fase 3" sem nenhum consumidor; deps: `firebase`, `lucide-react`, `next 16.2.3`, `react 19.2.4`, `tailwindcss 4.2.2`. Sem `motion`, `clsx`, `cva`. Primitivas `Modal`, `StatusBadge`, `PageHeader`, `EmptyState` existem em `components/ui/` e **nenhuma página as importa**.

**Landing** (`app/page.tsx`, 835 linhas, fora do grupo `(public)`): hero split com badge + h1 + sub + 2 CTAs + stats (5 elementos, viola a regra); `DashboardMockup` = PNG estático de um "Dashboard Financeiro" fictício (não é o produto); 9 eyebrows numerados; mini-pipeline falso em divs (`#vantagens`); 2 zigzags em `#sobre`; ~14 loops infinitos; copy cita "use nosso chat" (não existe chat); CTAs com 5 labels para 2 intenções; `Header` usa `window.addEventListener('scroll')` e `<Link><Button/></Link>` (HTML inválido).

**Catálogo**: `SitesGrid` (landing) e `ProductsGrid` (`/products`) são cards diferentes; desconto de 15% só na landing (hardcoded `0.85` e "3x"); `/products/[slug]` é client component sem `generateMetadata`; sem `sitemap`, `robots`, `not-found`, `loading`, `error`, Product JSON-LD.

**Áreas logadas**: 100% client; cada página reinventa modal (16 `fixed inset-0`), skeleton, mapa de cores de status, toast, stat card; ~250 usos de paleta crua (`green-500`, `bg-black/75`, `bg-white text-black`, `[color-scheme:dark]`, `text-teal-300`) que quebram o light mode; sem toast, sem charts tokenizados; `DominioStage` tem formulário inalcançável (L22-25); `admin/configuracoes` é majoritariamente não funcional.

**Dados que afetam o visual** (follow-ups, não escopo visual): pedidos carregam 3 campos de status; checkout não grava `productId`/`paymentStatus`; `products.price` em centavos vs `orders.price` em reais (admin imprime centavos como reais).

---

## Direção visual: "Deep Space Orange v3: Signal"

Metáfora: um HUD futurista (base escura, grid técnico, glass) com **etiquetas físicas coladas** (stickers neo-brutais, cores chapadas) marcando o que importa: preço, desconto, etapa, número.

### Papéis de cor (trava de cor)
- **brand** `#FF570E`: ação. CTAs primários, links, nav ativa, etapa atual. Nunca como sticker de informação.
- **cobalt**: tech, dados, estado "ao vivo", dev, deploy, DNS, "nossa vez" no fluxo do projeto.
- **sun** (amarelo): dinheiro, desconto, preço, atenção, "novo", countdown, "sua vez" no fluxo do projeto.
- **success / warning / danger**: estados finais, bloqueio, erro. Tokenizados.
- Regra: **uma cor de acento por componente**. Regra de etapa: *sun = sua vez, cobalt = nossa vez, verde = concluído, âmbar = bloqueado*.
- Sem roxo, sem `#000`/`#fff` puros (exceto `--paper-fixed` para o QR Code), sombras tingidas no light.

### Tokens novos (nomes evitam colisão com a paleta do Tailwind)

| Token | Light | Dark | Uso |
|---|---|---|---|
| `--cobalt` | `#1D4ED8` | `#5B8CFF` | texto/ícone/borda (6.4:1+) |
| `--cobalt-fill` / `--on-cobalt` | `#1D4ED8` / `#FAFAFA` | `#2F5BFF` / `#FAFAFA` | fundo sólido + label |
| `--sun` | `#FFD60A` | `#FFD60A` | FILL com texto `--ink-fixed` |
| `--sun-text` | `#8A5200` | `#FFD60A` | amarelo como texto |
| `--ink` | `#0F0F0F` | `#ECECEC` | borda + sombra dura dos stickers (inverte por tema; no dark o near-black sumiria) |
| `--ink-fixed` / `--paper-fixed` | `#0F0F0F` / `#FFFFFF` | iguais | texto sobre sun; QR mat |
| `--brand-ink` | `#C24000` | `#FF7A3D` | laranja como texto pequeno (laranja puro sobre branco = 3.17:1) |
| `--success` / `--warning` | `#15803D` / `#B45309` | `#4ADE80` / `#FBBF24` | corrige AA no light (atuais 3.3:1 e 3.05:1) |
| `--info` | alias de cobalt | | um azul só |
| `--sticker-offset` / `--sticker-border` | 4px / 2px | 3px / 2px | `--shadow-sticker: off off 0 0 var(--ink)`, `-sm`, `-hover` |
| `--glass-1-*` | bg `rgba(255,255,255,.55)`, blur 12px, borda `.06`, edge `.65` | bg `rgba(20,20,20,.55)`, borda `.08` | chrome leve (header capsule, toolbars) |
| `--glass-2-*` | bg `rgba(250,250,250,.82)`, blur 24px, borda `.10` | bg `rgba(10,10,10,.78)`, borda `.12` | estrutural (sidebars, modais, sheets) |
| `--z-*` | raised 10, sticky 20, nav 40, header 50, overlay 60, modal 70, toast 80, skip 90 | | substitui 28 z-index soltos |
| `--tracking-*` | display -0.035em, h1 -0.03em, h2 -0.02em, h3 -0.01em, body 0, label 0.08em, mono 0.12em | | tracking por tamanho |
| `--radius-sticker` | 4px | | `rounded-sticker` |

Base: `:root { color-scheme: light } .dark { color-scheme: dark }` (mata `[color-scheme:dark]`); `::placeholder { color: var(--muted) }`; `@custom-variant reduced-transparency`.

### Springs em CSS (`linear()`, dentro de `@supports (transition-timing-function: linear(0, 1))`, fallback `cubic-bezier` fora)
Cada curva só é correta com sua duração par. Expor como `@utility motion-snappy|smooth|bouncy|exit` (duração + easing juntos) e documentar "nunca misturar".

```css
/* snappy: crítico (k=484,c=44), 300ms */
--ease-spring-snappy: linear(0, 0.065 6%, 0.2 13%, 0.351 19%, 0.491 25%, 0.611 31%, 0.708 38%, 0.783 44%, 0.841 50%, 0.885 56%, 0.917 63%, 0.941 69%, 0.958 75%, 0.97 81%, 0.979 88%, 0.985 94%, 1);
/* smooth: crítico (k=216,c=29.4), 450ms */
--ease-spring-smooth: linear(0, 0.053 6%, 0.168 11%, 0.302 17%, 0.432 22%, 0.548 28%, 0.646 33%, 0.727 39%, 0.792 44%, 0.842 50%, 0.881 56%, 0.911 61%, 0.934 67%, 0.951 72%, 0.964 78%, 0.974 83%, 0.981 89%, 0.986 94%, 1);
/* bouncy: zeta .68, 500ms, overshoot 5.4% (só após momentum) */
--ease-spring-bouncy: linear(0, 0.066 5%, 0.219 10%, 0.402 15%, 0.581 20%, 0.737 25%, 0.859 30%, 0.947 35%, 1.004 40%, 1.037 45%, 1.052 50%, 1.054 55%, 1.049 60%, 1.04 65%, 1.03 70%, 1.02 75%, 1.012 80%, 1.006 85%, 1.002 90%, 0.999 95%, 1);
/* exit: crítico (k=900,c=60), 200ms */
--ease-spring-exit: linear(0, 0.09 8%, 0.264 17%, 0.442 25%, 0.594 33%, 0.713 42%, 0.801 50%, 0.864 58%, 0.908 67%, 0.939 75%, 0.96 83%, 0.973 92%, 1);
--dur-snappy: 300ms; --dur-smooth: 450ms; --dur-bouncy: 500ms; --dur-exit: 200ms;
```

### Materiais e forma
- `.glass-1` (chrome leve) e `.glass-2` (estrutural): blur + saturate, 1px edge clara no topo, sombra tingida. Nunca glass-1 dentro de glass-1. Fallbacks: `prefers-reduced-transparency`, `@supports not (backdrop-filter)`, `prefers-contrast: more` → superfície sólida + borda forte.
- `.sticker` (+ `-sun|-cobalt|-brand|-ink|-surface`, tamanhos `-sm 24px|-md 32px|-lg 44px|-xl bloco`): borda 2px `--ink`, raio 4px, sombra dura deslocada, `font-weight 700`; hover `translate(-2px,-2px)` + sombra maior; `:active` `translate(offset, offset)` e sombra zero com `transition-duration: 0` (press-in instantâneo, volta em spring). `tilt-l|tilt-r` (±2deg), no máximo 1 sticker inclinado por região.
- **Trava de forma**: chips pill, stickers 4px, controles (botões, inputs, icon tiles) 14px, cards/modais 20px, painéis hero/CTA/sheets 28px. Raio interno = externo menos padding, mínimo 4px.
- `.press` (`:active scale(.97)`, duração 0 na ida) em todo botão e card interativo.
- `card-spotlight` passa a seguir o ponteiro via `--mx/--my` setados por um `SpotlightTracker` (1 listener delegado, rAF).
- `.hud-frame`: chrome de janela de navegador para demos/hero (barra 36px, pill de URL, sem bolinhas semáforo coloridas).
- `.scroll-edge`: fade de 24px sob headers sticky no lugar de borda 1px. `.scroll-fade-x` para trilhos de chips.

### Tipografia (`@utility type-*`)
Geist (corpo), Space Grotesk 700 (`font-display`), Fira Code (mono). `type-display` clamp(2.75rem, 2rem+4vw, 5.5rem)/0.95/-0.035em; `type-h1` clamp(2.25rem…3.5rem)/1.02/-0.03em; `type-h2` clamp(1.75rem…2.75rem)/1.08/-0.02em; `type-h3` 1.25rem/1.3/-0.01em; `type-title` 1rem/600; `type-body` 1rem/1.6; `type-body-sm`; `type-small` 0.75rem; `type-label` mono 0.6875rem uppercase +0.12em; `type-kpi` display clamp(2rem…3rem) tabular-nums; `type-mono`. `text-wrap: balance` em display/h1/h2, `pretty` no corpo.

### Motion (política híbrida)
- CSS por padrão (transform/opacity, `motion-*`). `motion` só em: `Modal`, `Sheet`, `ToastViewport`, demos interativos, `StageFlow` (accordion), `EntregaStage`/`PixPaymentModal` (spring one-shot), `SidebarNav` (`layoutId` do item ativo).
- Importar sempre `import * as m from 'motion/react-m'` + `LazyMotion features={domMax} strict` via `components/motion/MotionIsland.tsx` (também aplica `MotionConfig reducedMotion="user"`). Regra ESLint `no-restricted-imports` proibindo `motion` de `motion/react`. `domMax` é obrigatório (drag + layout); carregado por `import()` dinâmico, chunk compartilhado.
- `Tabs` **sem motion**: indicador medido com `useLayoutEffect` + `ResizeObserver`, transição CSS `motion-snappy`. Assim o `CatalogGrid` da landing não puxa o chunk do motion.
- `lib/motion.ts`: `springs.snappy {duration:.3,bounce:0}`, `smooth {.45,0}`, `bouncy {.5,.25}` (só após drag release), `exit {.2,0}`; `materialize` (opacity+scale+blur juntos, mesmo caminho na saída; sem blur sob reduced motion); `projectDismiss(offset, velocity)` para sheets/toasts.
- Loops infinitos permitidos: aurora do hero, marquee do ticker, shimmer de skeleton, `Dot` ao vivo com estado real.

---

## Fases

Cada fase termina com `npm run lint` + `npm run build` verdes e commit próprio na branch `redesign/v3`. Ordem obrigatória: 0 → 1 → (2, 3, 4 podem intercalar) → 5 → 6 → 7.

### Fase 0: housekeeping
1. Commitar o trabalho pendente do Asaas (15 arquivos + `lib/fulfillment.ts`) em um commit separado (confirmar com o usuário a mensagem; é trabalho dele).
2. `git checkout -b redesign/v3`.
3. Salvar este plano em `docs/superpowers/specs/2026-10-13-design-v3-signal.md` (o repo já guarda specs lá).
4. `npm i motion clsx tailwind-merge class-variance-authority` e `npm i -D shiki`.

### Fase 1: fundações (`globals.css` + `components/ui/` + docs)

**`app/globals.css`**
- Adicionar tokens da tabela acima em `:root`/`.dark` e mapear em `@theme inline` (`--color-cobalt`, `--color-cobalt-fill`, `--color-on-cobalt`, `--color-sun`, `--color-sun-text`, `--color-ink`, `--color-ink-fixed`, `--color-paper-fixed`, `--color-on-brand`, `--color-brand-ink`, `--shadow-sticker*`, `--shadow-glass-1|2`, `--radius-sticker`, `--tracking-*`, `--ease-spring-*`). Tingir `--shadow-card*` no light (`rgba(40,20,5,…)`).
- Utilities novas (via `@utility` para aceitar variantes): `sticker*`, `tilt*`, `press`, `glass-1`, `glass-2` (manter `.glass` como alias até a Fase 2), `vibrancy`, `card-spotlight` (reescrita com `--mx/--my`), `hud-frame`, `scroll-edge`, `scroll-fade-x`, `field-control` (+`field-sm|lg`, substitui `.input`), `type-*`, `motion-*`.
- Blocos a11y: `prefers-reduced-motion` (stickers/press/tilt sem transição, `motion-*` em 1ms, spotlight estático), `prefers-reduced-transparency` + `@supports not (backdrop-filter)` (glass sólido), `prefers-contrast: more`, `forced-colors`.
- **Deletar agora** (zero consumidores): `blob-morph`/`animate-blob` (L293-299, L338), `.input` (L661-677), `discount-*`/`urgency-dot`/`price-slash`/`featured-card` + keyframes (L743-813) e seus nomes no bloco reduced-motion. Manter `.badge*` e `#comparacao table` até a Fase 2.
- `color-scheme` por tema, `::placeholder`, `@custom-variant reduced-transparency`.
- Tema shiki por tokens: `--shiki-token-keyword: var(--cobalt)`, string → sun-text, comment → muted, punctuation → faint, bg → inset.

**Libs**
- `lib/cn.ts`: `clsx` + `extendTailwindMerge` (registrar shadow `glow-*|card*|sticker*|glass-*`, radius `sticker`, tracking `*`, font-size `type-*`).
- `lib/motion.ts`, `lib/motion-features.ts` (`export default domMax`), `components/motion/MotionIsland.tsx`, `components/motion/SpotlightTracker.tsx`, `hooks/useDialogBehavior.ts` (focus trap + restore, Escape, scroll lock com compensação de scrollbar, `aria-modal`).
- `lib/status-styles.ts` (reescrita, só tokens): `StatusTone = 'brand'|'cobalt'|'sun'|'success'|'warning'|'danger'|'neutral'`; `STATUS_TONE_CLASSES`; `PROJECT_STAGE_TONE` = pending_payment: warning, briefing: sun, agendamento: sun, meet_confirmado: cobalt, em_desenvolvimento: cobalt, em_revisao: sun, aguardando_dominio: sun, entregue: success; `stageTone(order)` retorna cobalt em `em_revisao` quando `revisionPaid`; `LEGACY_STATUS_TONE` (admin), `TICKET_STATUS_TONE` (aberto brand, em_andamento cobalt, resolvido success), `PRIORITY_TONE` (alta danger, media sun, baixa neutral), `SLOT_TONE` (livre neutral, aguardando_link sun, confirmado cobalt, concluido success), `DEV_STATUS_TONE` (online success, ocupado sun, offline neutral).
- `lib/project-stages.ts`: `STAGE_ORDER`, `stageIndex`, `getProgressPercent` (move de `projetos/page.tsx` L123-135).
- `scripts/check-tokens.mjs` + `npm run lint:tokens` (regex de paleta crua sobre `app components lib`; vira gate na Fase 7).

**Componentes base (`components/ui/`)**, todos com `className` via `cn()`, server salvo indicado:

| Componente | Assinatura essencial | Substitui |
|---|---|---|
| `Button` | `variant: primary\|secondary\|ghost\|outline\|sticker\|danger`, `size: sm\|md\|lg\|xl\|icon`, `tone` (sticker), `loading`, `iconLeft/iconRight`, `href` (renderiza `Link`, resolve `<Link><Button/>`), `external` | `Button.tsx` atual; botões crus nas páginas |
| `Badge` | `tone`, `size`, `mono`, `dot`, `icon` (pill suave `bg-{tone}/10`) | `.badge*` |
| `Sticker` | `tone: surface\|sun\|cobalt\|brand\|ink`, `size`, `tilt: -2..2`, `as` | badges de desconto, chips "-15%", KPI |
| `StatusBadge` | `{tone}` ou `{stage}` ou `{status}`, `size`, `icon` | 9 mapas locais de cor |
| `Card` + `CardHeader` | `variant: bento\|glass\|inset`, `accent` (faixa 3px), `badge` (slot sticker), `spotlight`, `interactive`, `padding`, `as` | 40+ blocos `bento-card` manuais |
| `IconTile` | `icon`, `tone`, `size`, `sticker` | tile `bg-brand/10` repetido 12x |
| `Dot` | `tone`, `pulse`, `size` (sobre `.dot-live` com `--dot-rgb`) | dots ad-hoc |
| `Modal` (client, motion) | `open, onClose, title, description, size: sm..full, dismissible, originRef, initialFocusRef, footer` (portal, scrim, `materialize`, `transform-origin` do gatilho, focus trap, `glass-2`) | 16 modais `fixed inset-0` |
| `Sheet` (client, motion) | `open, onClose, side: bottom\|right\|left\|responsive, title, footer, dragToDismiss` (drag com `projectDismiss`, volta com `springs.bouncy`) | drawers mobile, painéis de edição |
| `Toast` | `ToastProvider` (estado, sem motion) + `ToastViewport` (`next/dynamic ssr:false`, só monta com ≥1 toast) + `useToast().toast({title, description, tone, duration, action})`; máx 3, swipe, pausa no hover, `aria-live` | toasts ad-hoc, "Salvo com sucesso!" inline |
| `Skeleton` | `variant: text\|card\|row\|avatar\|kpi`, `lines` + `SkeletonTable {rows, cols}` | 9 blocos `animate-pulse` |
| `PageHeader` | `eyebrow, title, description, actions, meta, backHref` | 25 `<h1>` manuais |
| `EmptyState` | `icon, title, description, action, tone, size` (ícone em sticker inclinado, container tracejado) | 11 blocos "Nenhum…" |
| `StatCard` | `label, value, format, delta, tone, icon, sparkline: number[], href, loading` (valor em `type-kpi` dentro de `Sticker`; sparkline SVG 64x20) | KPIs do admin |
| `Tabs` (client, **CSS**) | `value, onChange, items[{value,label,icon,count}], variant: underline\|pill, size`; `role=tablist`, setas, indicador medido | chips de filtro, toggles PIX/Cartão, abas de tickets |
| `Field`/`Input`/`Select`/`Textarea`/`PasswordInput` | `Field {label, htmlFor, hint, error, required}` liga `aria-describedby/invalid`; `Input {size, invalid, iconLeft, trailing, mono}` = `.field-control`; máscaras continuam no caller | `inputCls` locais, `AuthForm` |
| `Table`/`THead`/`TBody`/`TR`/`TH`/`TD` + `ResponsiveList<T>` | header sticky com `scroll-edge`, `tabular-nums`; `renderRow`/`renderCard` (tabela em `md+`, cards abaixo) | 10 `<table>` manuais |
| `Avatar` | `src, name, size, status` (iniciais com tom por hash) | 5 avatares locais |
| `ProgressSteps` | `steps[{label, description}], current, orientation, tone, interactive, onStepClick, busyIndex` | `StatusTimeline`, DEV_STEPS, `STEPS` da landing |
| `ProjectStageStrip` (client, CSS) | `current: ProjectStage, stages?, size: sm\|md, labels: all\|current\|none, animateOnView` (`<ol>` com `aria-current="step"`; feitos cobalt + check, atual contorno brand, conectores preenchem com delay) | pipeline falso da landing + `StatusTimeline` do dashboard |
| `HudFrame` | `url?, title?, children` (chrome `.hud-frame`) | barra de navegador falsa em `SitesGrid`/`ModelCard` |
| `Spinner` | `size` | `Loader2` espalhado |

**Showcase**: `app/(dev)/ds/page.tsx` (server, `notFound()` em produção) com todos os componentes em todos os tons, gatilhos de Modal/Sheet/Toast, nota de reduced motion. Serve para QA visual via Playwright.

**Docs**: reescrever `DESIGN_SYSTEM.md` como v3 "Signal" (papéis de cor + tabela de contraste, materiais e fallbacks, stickers onde pode/não pode, trava de forma, `type-*`, política de motion e os 4 springs, índice de componentes com "substitui", a11y, copy sem travessão, do/don't, comando `lint:tokens`). Atualizar a memória do projeto ao final.

### Fase 2: casca pública + landing

**Groundwork**
- `lib/constants.ts`: `DISCOUNT_PCT = 15`. `lib/pricing.ts`: `formatBRL(cents)`, `discounted(cents, pct)`, `installment(cents, n)`; JSDoc: `products.price` em centavos, `orders.price`/`CartItem.basePrice` em reais. `lib/money.ts` (reais) para o admin.
- `lib/catalog.ts`: `Category`, `CATEGORY_META` (label, features, `demo?: DemoKey`, featured), `inferCategory(name)` (move `META_MAP` de `SitesGrid`), `FILTER_CATEGORIES` (+ SaaS), `INCLUDED_IN_ALL`.
- `lib/cta.ts`: `CTA = { verModelos: 'Ver modelos', comecar: 'Começar agora', escolher: 'Escolher este modelo', demo: 'Ver demo', whatsapp: 'Chamar no WhatsApp' }`. Toda CTA pública importa daqui (uma label por intenção).
- `content/landing.ts`: `STEPS`, `REVIEWS` (quotes ≤3 linhas, acentos corrigidos), `COMPARISON_ROWS`, `TICKER_ITEMS`, `VANTAGENS`, `FAQ_ITEMS` (saem de `page.tsx` e `FAQ.tsx`).
- `types/index.ts`: `Product.references?`.
- Mover `app/page.tsx` → `app/(public)/page.tsx` (URL continua `/`, mantém `force-static`, Header/Footer vêm do layout do grupo). `(public)/layout.tsx` ganha `ToastProvider` + `SpotlightTracker`.

**Header** (`components/layout/Header.tsx`): trocar o scroll listener por sentinela com `IntersectionObserver`; cápsula `.glass-1` com `motion-smooth`; links com pill de hover; `Button href`. Drawer mobile em `components/layout/MobileDrawer.tsx` com ESC, focus trap, scroll lock, retorno de foco, saída via `@starting-style` + `transition-behavior: allow-discrete` (sem motion; Header está em todas as rotas). Nav continua Modelos / Como funciona / Comparação / FAQ.

**Footer**: manter watermark; remover `dot-live` "Todos os sistemas operacionais" (não há fonte real); adicionar "Catálogo completo" → `/products`; ícones lucide; "© {ano} Crably. Feito no Brasil."

**Landing seção a seção** (âncoras preservadas; orçamento de 3 eyebrows: `#sites`, `#sobre`, CTA final; ≥4 famílias de layout):
- **Hero** (`components/sections/Hero.tsx`): 4 elementos: H1 "Seu site no ar em até 2 semanas." (mantém `WordReveal`), sub ≤20 palavras ("Modelos prontos para empresas B2B. Preço fixo, sem reunião de orçamento, entrega em até 14 dias úteis."), CTA primária `CTA.verModelos` → `#sites`, secundária outline "Como funciona". Remove badge "Lançamento" e `SpecSheet`. `pt-24`, `min-h-[min(100svh,900px)]`, `tech-grid` estático, orb em `hero-orb-drift` (scroll-driven), noise; remove `tech-grid-pan`, `animate-glow`, beam.
  - `components/hero/HeroVisual.tsx` substitui `DashboardMockup` (1 instância, ordem CSS): `HudFrame` `.glass-2` com título "Painel do cliente" + pill `app.crably.com.br/dashboard`, par de imagens dark/light (atuais até a captura da Fase 7), `priority` + `sizes`, raio 20px; dois `Sticker` absolutos: sun "15% OFF na 1ª compra" `tilt-l`, cobalt "Entrega em até 14 dias úteis" `tilt-r` (em `<sm` encurtam). Entrada CSS one-shot `motion-bouncy` escalonada; reduced motion instantâneo.
- **Ticker** (`TickerStrip.tsx`): o único marquee e a "faixa de stats": itens viram stickers (sun 15% OFF, cobalt 14 dias úteis, ink preço fixo, cobalt painel, ink Asaas), sem "✦"; link `CTA.verModelos`. Reduced motion: linha estática.
- **#vantagens** (`Vantagens.tsx`): só H2; 5 células = 5 conteúdos, remove números "01…05" e `beam-track`. A (span 4, gradiente cobalt): "Seu site no ar em até 14 dias úteis" + `ProjectStageStrip current="em_desenvolvimento" animateOnView` com legenda "Exemplo de acompanhamento no painel" (substitui o pipeline falso). B (span 2, tinta sun) preço fixo + sticker "Sem surpresa no final". C (span 2, `.glass-1` sobre `dot-grid`) suporte WhatsApp com link real. D (span 2, gradiente brand) design que gera confiança. E (span 2) processo em 4 passos com 4 stickers ink numerados → `#como-funciona`. `ScrollReveal stagger`.
- **#sites**: eyebrow "Modelos de site", H2, sub, helper WhatsApp; `<CatalogGrid mode="landing" />` (Fase 3). Remove badge do header.
- **#como-funciona** (`ComoFunciona.tsx`): stepper horizontal em `lg` (2x2 em `md`, trilho vertical no mobile); números em stickers (1 ink, 2 sun pagamento, 3 ink, 4 cobalt painel); copy "chat" → "Chame a gente no WhatsApp"; CTA `CTA.verModelos`.
- **#comparacao + #garantia** (`Comparacao.tsx`): H2 "Crably, freelancer ou agência?"; mantém `<table>` com `scope`; "Recomendado" vira sticker sun no `<th>`; mobile em cards por linha; faixa de garantia `.glass-2` com 3 stickers ink; CTA `CTA.verModelos`.
- **#avaliacoes** (`Avaliacoes.tsx`): H2; sticker ink "4,9 / 5" + "30+ projetos entregues"; masonry mantido; quotes de `content/landing.ts`.
- **#sobre/#equipe** (`Sobre.tsx`): colapsa 2 zigzags em 1 split editorial: foto `/images/crably.webp` com `dot-grid` e `figcaption`; eyebrow "Quem somos", H2, 2 parágrafos, 4 valores em lista 2x2 (sem cards). Remove chip "Time disponível agora", "Pode contar com a gente" e stats duplicados.
- **#faq** (`FAQ.tsx`): mantém coluna sticky + accordion; troca `maxHeight` por `grid-rows-[0fr]/[1fr]` + `motion-smooth`; `aria-expanded/controls`; resposta 1 cita WhatsApp; FAQPage JSON-LD na página.
- **CTA final** (`FinalCta.tsx`): anéis estáticos (remove `spin-slow`), sticker sun "15% OFF na 1ª compra" `tilt-l`, H2 "Seu site profissional começa aqui.", `CTA.comecar` → `/login?mode=register`, link WhatsApp.
- `app/(public)/page.tsx` fica ~80 linhas compondo as seções + JSON-LD Organization/WebSite/FAQPage + `metadata` com canonical. Deletar `components/ui/DashboardMockup.tsx` e `.badge*`/`#comparacao` do CSS quando migrados.

### Fase 3: catálogo, página do produto e demos interativos

**Catálogo unificado**
- `components/catalog/ProductCard.tsx` (client): `product, variant: landing|catalog, onDemo, onChoose, index`; `next/image` + `sizes`, `HudFrame`, 16:10 com scroll de hover mantido, chip de categoria, sticker sun "Destaque" (substitui borda gradiente animada), features de `CATEGORY_META`, preço com `discounted()`, sticker sun "-15% na 1ª compra", "antes", "ou 3x de … sem juros" via `installment()`. Placeholder sem imagem = ícone + "Imagem em breve" (sem UI falsa).
- `components/catalog/useProducts.ts`: `getDocs` com cache de promessa em módulo. `components/catalog/CatalogGrid.tsx` (client): `mode: landing|catalog`; trilho de filtros = `Tabs pill` + chip WhatsApp + contador; grid; faixa "incluso em todos"; `EmptyState`; `DemoModal` e `AuthModal` via `next/dynamic({ ssr:false })` (motion fora do JS inicial da landing); `preloadDemo(key)` no `pointerenter/focus` de "Ver demo". `SitesGrid.tsx` e `ProductsGrid.tsx` são deletados.
- `app/(public)/products/page.tsx`: H1 "Todos os modelos", sub, `<CatalogGrid mode="catalog" />`, `loading.tsx` com grid de skeleton.

**Página do produto (split server/client)**
- `lib/firebase-config.ts` compartilhado; `lib/products.server.ts` (`server-only`, `firebase/firestore/lite`): `getProductBySlug` (com `cache`), `listProducts()`. Funciona porque `products` já é lido sem auth.
- `app/(public)/products/[slug]/page.tsx` (server): `revalidate = 600`, `generateMetadata` (título, descrição, OG = `images[0]`), `notFound()`, Product JSON-LD (`offers.price` cheio em BRL), renderiza `ProductDetail` (client, recebe dados por props). Fallback se a leitura server for bloqueada: manter fetch client + metadata estática.
- `ProductDetail.tsx`: breadcrumb, chip de categoria, H1, descrição, lista "Inclui"; coluna esquerda sticky com `Tabs` "Demo interativa" | "Imagens" (`ProductGallery` com crossfade `AnimatePresence` e lightbox em `Modal` com `layoutId`); card de preço `.glass-1` com preço com desconto, sticker sun, parcelas, `CTA.escolher`, nota "Pagamento seguro via Asaas"; referências com `ExternalLink`. Fluxo de compra inalterado. `loading.tsx` e `not-found.tsx` ("Modelo não encontrado").

**Sistema de demos** (`components/demos/`)
```
types.ts        DemoKey = institucional|landing|vendas|ecommerce|blog|saas; DemoProps = { device }
registry.ts     DEMOS[key] = { title, description, url, load: () => import(...), snippet: () => import(...) }
DemoLoader.tsx  client; next/dynamic(DEMOS[key].load, { ssr:false, loading: DemoSkeleton }); preloadDemo(key)
DemoFrame.tsx   client; chrome .glass-2 + pill URL "exemplo.crably.com.br/…" marcado "exemplo"; Tabs desktop/mobile
                (só muda largura do container; demos são @container roots com variantes @md:), toggle "Ver código"
                (Code2, aria-pressed; desktop split 55/45 com painel deslizando, mobile troca de view), reset
                (RotateCcw → key++), rodapé "Dados de exemplo. Este demo é um recorte real do código que entregamos."
                Props: { demo, variant: inline|modal|compact, defaultDevice, showCode, className }
DemoModal.tsx   client, dynamic; Modal xl (sheet em <md); abas "Demo" | "Imagens"; rodapé sticky com preço + sticker
                "-15% na 1ª compra" + CTA.escolher (fecha o demo antes de abrir AuthModal)
CodePanel.tsx   client; HTML pré-realçado + numeração CSS + botão copiar (toast "Código copiado")
primitives/     DemoButton, DemoChip, DemoInput, DemoToast, Bars (SVG), Sparkline (SVG)
data/           ecommerce.ts, blog.ts, saas.ts, vendas.ts (pt-BR, marcas fictícias)
<key>/Demo.tsx + snippet.generated.ts
```
Contrato de cada demo: `export default function Demo({ device })`, estado próprio, sem router/Firestore/`window` no escopo de módulo, sem `Date.now()` no render, ≤250 linhas, `--demo-accent` próprio (simula o site de um cliente), só `motion/react` (via `MotionIsland`), lucide, primitives e Tailwind; `whileTap={{ scale: .96 }}` em todo botão.

Os seis demos e o que o visitante faz:
1. **E-commerce "Loja Aurora"**: chips de categoria (`layoutId`), grid de 6 produtos com `layout`, "Adicionar" com badge do carrinho pulando, drawer de carrinho (qtd, subtotal), checkout PIX/cartão → sticker "Pedido confirmado". Arte dos produtos = swatches CSS.
2. **SaaS "Painel Fluxo"**: sidebar colapsável, abas 7d/30d/90d, 3 KPIs com delta em sticker, `Bars` (12 barras com spring ao trocar período, tooltip ancorado), `Sparkline`, tabela "últimos pedidos" com chips.
3. **Landing "Studio Norte"**: tela única, switch claro/escuro local, CTA abre form nome/e-mail com validação → `DemoToast`.
4. **Blog "Portal Horizonte"**: abas com sublinhado `layoutId`, busca ao vivo, 8 cards com reorder, painel de leitura com "Voltar".
5. **Institucional "Construtora Prisma"**: nav com scroll-spy no scroll do próprio frame (IntersectionObserver), seções empilhadas, form de contato com validação e sucesso.
6. **Página de Vendas "Curso Método Base"**: countdown iniciado em `useEffect` (rotulado "contador de exemplo"), toggle Mensal/Anual com flip de preço, card de preço + bullets, accordion CSS de 3 itens, "Quero começar" → sucesso.

**"Ver código"** (build-time, `shiki` devDependency): cada `Demo.tsx` marca 40-80 linhas reais entre `// @snippet:start` e `// @snippet:end`; `scripts/gen-demo-snippets.mjs` extrai, dedenta, realça com `createCssVariablesTheme({ variablePrefix: '--shiki-' })` e grava `snippet.generated.ts` (`{ html, code, lines, file }`); scripts `snippets`, `prebuild`, `snippets:check`. Gerados commitados. (Rejeitados: string mantida à mão = drift; `?raw` do Turbopack = só Turbopack e sem curadoria; shiki em runtime = sem pai server dentro de modal lazy.)

Pontos de montagem: card do catálogo → `DemoModal`; página do produto → `DemoFrame variant="inline"`; dashboard `contratar` → `DemoFrame variant="compact"` (Fase 5).

### Fase 4: auth, legais, arquivos de app
- `app/(auth)/layout.tsx`: `lg:grid-cols-[46%_1fr]`; painel esquerdo (oculto `<lg`) com `aurora-bg` estático, `HudFrame` com o par de imagens do painel, stickers sun/cobalt, H2 "Seu site, do pedido à entrega, em um só painel.", 3 bullets; direita com logo + `ThemeToggle` e card opaco do form. `ToastProvider` no layout.
- `AuthForm.tsx`: `Field`/`Input`/`PasswordInput`, medidor de força com tokens (`danger ≤2`, `warning 3`, `success ≥4`), hint sem "·", erro em `role="alert"`, `Button loading`, troca de modo com `key={mode}` + CSS. `AuthModal.tsx` vira wrapper de `Modal size="sm"`. `AuthGuard` com fallback `ShellSkeleton` (Fase 5).
- `LegalPage.tsx`: `type-*`, 1 eyebrow, sticker ink "Resumo", "Atualizado em {data}"; travessões do conteúdo viram dois-pontos, sem mudar o texto.
- `app/not-found.tsx` (sticker ink "404", `Button href="/"`, `CTA.verModelos`), `app/error.tsx` (`unstable_retry` no Next 16, não `reset`), `app/sitemap.ts` (rotas estáticas + `listProducts()` em try/catch, `revalidate = 3600`), `app/robots.ts` (disallow `/dashboard`, `/admin`, `/api`, `/login`), `app/layout.tsx` metadata sem travessão ("Crably | Sites profissionais com preço fixo").

### Fase 5: shell unificado + área do cliente (vitrine do hero)

**Shell** (`components/shell/`): `AppShell { config: ShellConfig, headerRight, children }` envolve `MotionIsland`, `Sidebar` (`glass-2`, `w-64`/`w-[4.5rem]`, colapsável nas duas áreas, `useSidebarCollapsed` lendo localStorage só em efeito, chaves `admin-sidebar-collapsed`/`customer-sidebar-collapsed`), `SidebarNav` (pill ativo `m.span layoutId="shell-nav-active"`, filtro por `roles`), `Header` (`glass-1`, eyebrow da seção, breadcrumb via `ShellHeaderContext`, `scroll-edge`), `NavDrawer` (mobile, `Sheet side="left"`), `UserCard` (`Avatar` + `Dot live` para dev), `CartButton` (sticker brand com contagem), `ShellSkeleton` (estático, sem hooks; usado por `AuthGuard` e `loading.tsx`), `PageSkeleton`. Configs `nav.customer.ts`/`nav.admin.ts` com labels/hrefs atuais; admin: itens Dashboard/Pedidos/Sites/Clientes/Tickets/Devs com `roles: ['admin']`, Agendamentos/Meus Pedidos/Configurações para ambos (só nav; guard inalterado, F1). Layouts viram finos; deletar `components/dashboard/Sidebar.tsx`, `DashboardHeader.tsx`, `components/admin/Sidebar.tsx`. `loading.tsx`/`error.tsx` em `(customer)/dashboard` e `(admin)/admin`. `ToastProvider` nos dois layouts.

**Extração compartilhada**: `lib/tickets.ts` (tipos/labels), `lib/dev-steps.ts`, `lib/dates.ts`, `lib/money.ts`; `components/projects/` (`OrderCard`, `PendingOrderRow`, `ProgressRing`, `DevProgress` sobre `ProgressSteps`, `StageSummary`, `StageFlow`, `DeployPreviewCard`, `DnsRecordsTable`); `components/product/IframePreview.tsx` (iframe escalado com fallback bloqueado, dentro de `HudFrame`); `components/dashboard/` (`PortfolioSheet`, `CartItemCard`, `OrderSummaryCard`); `components/tickets/` (`TicketDetailModal`, `NewTicketModal {mode}`, `TicketRow`); `components/charts/` (`AreaChart`, `DistributionBars` tokenizados). Handlers Firestore ficam nos arquivos de página; extração move só JSX.

**Páginas do cliente**
- `projetos/page.tsx` (vitrine): `PageHeader` + ação "Contratar outro site"; banner de sucesso → toast; pendentes → `PendingOrderRow` (sticker sun com preço, "Verificar" com loading); vazio → `EmptyState`; lista `m.ul` com `layout="position"`. `OrderCard`: `ProgressRing` 44px, título display, `StatusBadge stage`, chip EXPRESS, preço mono (success quando entregue), "Ver projeto"/"Ver site"; `ProjectStageStrip labels="all"` em `md+` e `current` abaixo; meta com countdown em sticker sun (urgente) ou danger (atrasado). Remove todas as cores cruas (L35-95, 397, 405-407…).
- `projetos/[id]`: breadcrumb, `PageHeader` + strip + sticker; mapear `briefingNotes`, `references`, `meetSlotId`, `domainName` no `setOrder` (leitura apenas). `StageFlow` como accordion `m.div` height auto/0 com `AnimatePresence`; etapas feitas abrem `StageSummary` read-only (uma por vez), ativa sempre aberta, bloqueadas `aria-disabled`. Etapas restyladas com `Field`/`Button`/`Sticker` sem mudar fetch/updateDoc. **`DominioStage` L22-25**: `isConfirmed = saved || !!order.domainName || order.projectStage === 'entregue'` (corrige form inalcançável). `EntregaStage`: sticker success com spring one-shot (gated por `sessionStorage`), sem confete.
- `contratar`: `ProductCard variant="dashboard"` (preço + sticker sun "-15%", botões `secondary`/`primary`), banner 1ª compra em tom sun, `PortfolioSheet` com `IframePreview` e `DemoFrame compact`, toast via `useToast`. `ConfigurarPedidoModal` sobre `Modal lg` com grid `1fr lg:[1fr_300px]` (corrige `w-72` fixo), tiles de opção `aria-pressed`, resumo com total em sticker sun; matemática intacta.
- `carrinho`: `CartItemCard`, `Field`s (date sem `[color-scheme:dark]`), `OrderSummaryCard` sticky com sticker sun de desconto e `Tabs pill` PIX/Cartão, `Button loading`; skeletons para desconto/comprador; `handleCheckout` intacto. `PixPaymentModal` sobre `Modal sm dismissible={!paid}`, QR em `bg-paper-fixed`, copiar com feedback + toast, `Dot live`, estado pago com spring.
- `tickets`, `configuracoes`: `PageHeader`, `StatCard`, `Tabs` com contagem, `TicketRow`, modais compartilhados; avatar upload com `Avatar`, salvar → toast; escritas Firestore inalteradas. `orders/[id]` legado fica intocado (F8).

### Fase 6: admin
- `admin/page.tsx`: `PageHeader` (saudação sem emoji no eyebrow), 4 `StatCard` (brand/cobalt/neutral/sun) com deltas calculados dos dados já carregados, `AreaChart` tokenizado por `style` (`var(--brand)`, `var(--surface)`, `var(--grid-line)`) + tabela oculta para a11y, `DistributionBars` (série única brand), recentes com `Avatar` + `StatusBadge`, skeletons espelhando o layout. **Fix de exibição**: receita soma `o.price ?? product.price/100` e formata sem `/100` (L214/L327).
- `pedidos`: `DataTable` (ID mono, cliente, produto, dev, etapa `StatusBadge stage` + legado, valor, data, ações), `OrderViewModal` (Modal), `OrderEditSheet` (`Sheet responsive`), `ConfirmModal danger`; fallbacks de nome/preço na leitura; `updateDoc/addDoc/deleteDoc` intactos.
- `clientes`: `StatCard`s, `DataTable` com `Avatar`, dinheiro via `o.price ?? price/100`.
- `tickets`: `Tabs underline` com contagens, `TicketRow showCustomer`, `StatusBadge` de prioridade, modais compartilhados.
- `devs`: `Tabs pill` com `Dot` de presença (estado real), `DevCard` com stickers cobalt nos números, modais sobre `Modal`; `MOCK_DEVS` e presença intactos (F6).
- `agendamentos`: resumo do mês em stickers, `CalendarGrid` com dots por `SLOT_TONE`, `SlotCard` tokenizado; escritas intactas.
- `templates`: `ProductSheet` (`Sheet right xl`: form + `IframePreview`), cards com sticker neutral de vendas, `ConfirmModal`.
- `meus-pedidos`: `DevOrderCard` em `components/admin/` com `StatusBadge`, countdown sun, `DevProgress interactive`, deploy editor cobalt, domínio em tile cobalt (substitui teal), `Button loading`.
- `configuracoes`: alinhar visual sem fingir sucesso: perfil read-only com badge "Edição em breve", seções não funcionais com controles desabilitados e sticker "Em breve", linha de `ThemeToggle` (F7).

### Fase 7: gate de light mode, captura do hero, QA final
1. **Passe mecânico** de cores cruas (regex: `(green|emerald|red|rose|blue|sky|indigo|amber|yellow|orange|purple|violet|teal|neutral|gray|zinc)-(50|[1-9]00)`, `bg-white|text-white|bg-black|text-black|shadow-black|shadow-2xl|color-scheme:dark|transition-all`) com a tabela de substituição: green→success, red→danger, yellow/amber (pendente)→warning, (promo/preço)→sun, orange não-brand→sun, blue/purple/teal→cobalt, `bg-white text-black`→`bg-ink text-background`, scrims→`bg-overlay`, `text-white` sobre fills→`text-on-brand|on-cobalt`, QR→`bg-paper-fixed`, `shadow-2xl`→`shadow-glass-2|card-hover`, `transition-all`→propriedades explícitas, `z-[..]`→`z-(--z-*)`, SVG `#FF570E`→`var(--brand)`. Exceções documentadas: overlays sobre foto (`bg-black/50`), QR mat.
2. `npm run lint:tokens` = 0 → adicionar trava `@theme { --color-*: initial }` antes do `@theme inline` (paleta crua para de compilar), remover `.glass` alias.
3. **Captura do hero**: seed de 3 pedidos de demonstração via `scripts/seed-demo-orders.mjs` (`demo: true`, `--clean`; fallback `app/api/dev/seed/route.ts` 404 em produção) em conta de teste; Playwright com `browser_run_code_unsafe` criando contexto `{ viewport: 1440x900, deviceScaleFactor: 2 }` (contorna o DPR 0.333 local), `/dashboard/projetos` dark e light, clip 1440x900 → `public/images/dashboard-dark.png`/`-light.png`; `scripts/optimize-images.mjs` redimensiona para 1600 e comprime (<300 KB); atualizar `width/height` em `HeroVisual`; deletar `owners.webp` e tirar `crably.png` de `public/`.
4. QA (matriz abaixo), atualizar `DESIGN_SYSTEM.md`, `ARCHITECTURE.md` (novas pastas), memória do projeto.

---

## Melhorias extras encontradas (não visuais; registrar como follow-ups, não fazer em silêncio)
- F1 developers acessam todas as rotas admin (só a nav filtra).
- F2 `admin/page.tsx` lê `projectStatus` legado que o checkout nunca grava (L218, L222-229, L263).
- F3 `app/api/checkout/route.ts` não grava `productId`/`paymentStatus`/`projectStage`; pedidos não pagos caem em `briefing` no cliente (`projetos/page.tsx` L251).
- F4 `pedidos` sem ordenação/paginação. F5 `clientes` filtra `paymentStatus=='paid'` que não existe. F6 `MOCK_DEVS` com pravatar. F7 `admin/configuracoes` sem handlers. F8 rota órfã `orders/[id]`. F9 fórmulas de prazo divergem (dias corridos vs úteis). F10 campos mortos `domainHost/User/Pass`. F11 ticket do admin sem `description`.
- API routes `app/api/projetos/[id]/*` sem checagem de auth/ownership (segurança, fora do escopo visual, mas deve ser priorizado).
- `next.config.ts` permite `dicebear`/`randomuser`/`lh3` sem uso.

---

## Verificação

**Por fase**: `npm run lint`, `npm run build` (confirmar `/` como `○ Static`, `/products/[slug]` como ISR, First Load JS de `/` ≤ baseline + 10 KB, chunks `components_demos_*` separados, `motion` ausente dos chunks iniciais de `/`), `npm run lint:tokens` (Fase 7 = 0).

**Playwright MCP** (rotas `/`, `/products`, `/products/[slug]`, `/login`, `/login?mode=register`, `/privacidade`, `/xyz`, `/ds`, e com credenciais: `/dashboard/contratar|carrinho|projetos|projetos/[id]|tickets|configuracoes`, `/admin/*`):
- dark e light (`localStorage.theme='light'` + reload) × 390 / 768 / 1440 (`browser_resize`).
- `browser_emulate_media reducedMotion:'reduce'`: stickers aparecem na hora, ticker estático, FAQ sem transição, modais em cross-fade, demos instantâneos. `contrast:'more'` e `forcedColors`: glass sólido, stickers com borda.
- Teclado: Tab preso no Modal/Sheet, Escape fecha, foco volta ao gatilho, `aria-expanded` no FAQ, `aria-current="step"` na strip, drawer mobile acessível.
- Sheet drag-to-dismiss em 390; toasts empilham e saem pelo mesmo caminho.
- Console sem warnings de hidratação em reload de cada rota.

**Pre-flight (greps, todos zero ou dentro do orçamento)**: `—`/`–` em JSX e `content/`; cadeias ` · `; `eyebrow` nas seções da landing ≤ 3; `window.addEventListener('scroll'`; strings de CTA fora de `lib/cta.ts`; `infinite` em `globals.css` só marquee/aurora/skeleton; `<img ` em `app/(public)`; hero = H1 + p + CTAs; splits imagem+texto consecutivos ≤ 2; marquee = 1; `motion.div` (só `m.*`).

**Regressão Firestore**: diff de todo `updateDoc/setDoc/addDoc/deleteDoc/fetch('/api/…')` antes e depois; payloads idênticos.

---

## Riscos
- `linear()` sem `@supports` invalida a transição inteira (Safari <17.2, Firefox <112): guardar sempre.
- `LazyMotion strict` quebra em qualquer `motion.div`: lint rule cobre. `MotionConfig reducedMotion` não zera `filter`: `materialize` desliga blur via `useReducedMotion()` (só valores, nunca markup, para não quebrar hidratação).
- `tailwind-merge` precisa do `extend` ou `shadow-sticker` vs `shadow-card` não deduplicam.
- Bundle: 6 demos + motion só via dynamic import; medir no build. Toast viewport lazy para a landing não pagar o motion.
- Hidratação: localStorage só em efeitos; `ShellSkeleton` estático; `CartProvider` abaixo do `AuthGuard`.
- Trava `--color-*: initial` só depois do `lint:tokens` zerado, senão 170+ usos ficam sem estilo.
- Sombra de sticker near-white no dark pode ficar "alta": limitar densidade (regra 1 inclinado por região).
- Leitura server de `products` depende das rules públicas (já são); sitemap em try/catch para o build não falhar sem rede.
- Seed em Firestore de produção: só conta de teste, `demo: true`, `--clean`.

## Pré-requisitos do usuário
1. Autorizar o commit do trabalho pendente do Asaas (Fase 0).
2. Credenciais de teste (cliente, admin, developer) para o QA das áreas logadas e para a captura do hero.
3. Confirmar se as rules do Firestore permitem o seed pelo client SDK (senão usa-se a rota dev-only).

## Referências de leitura antes de codar (Next 16 diverge do treinamento)
`node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md`, `…/03-api-reference/03-file-conventions/error.md` (`unstable_retry`), `…/02-guides/lazy-loading.md` (`ssr:false` só em client), `…/03-api-reference/04-functions/generate-metadata.md`, `…/03-file-conventions/01-metadata/sitemap.md` e `robots.md`, `…/03-api-reference/08-turbopack.md`.
