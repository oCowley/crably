# Design v4 "Raw Signal": neo-brutalismo + dark tech

Addendum ao spec v3 (`2026-10-13-design-v3-signal.md`). Decisão do usuário em 2026-10-13: priorizar o neo-brutalismo como linguagem principal, em versão "dark tech", para uma software house pequena fugir do visual padrão de agência.

Receita pedida: preto + branco + uma cor vibrante → tipografia enorme → bordas marcadas → cards assimétricos → elementos técnicos → micro-animações.

## Leitura aplicada

| Item | Como ficou |
|---|---|
| Paleta | Site público só com papel, tinta e laranja. `--ink` (borda e sombra de tudo) é preto no claro e branco no escuro. Cobalto e amarelo saem da decoração e ficam apenas como semântica de etapa no painel (sua vez / nossa vez), cru como o resto. |
| Bordas e sombras | 2px de tinta em cards, inputs, botões, tabelas, painéis e modais. Sombras duras deslocadas (4px card, 8px painel, laranja no hover de ação). Sem glass, sem blur, sem glow. |
| Forma | Raio 0 em cards, painéis e modais; 4px em controles e stickers; pill só em avatar e dot. Os demos dos clientes restauram raios suaves via `demo-root`. |
| Tipografia | Display até 8rem com leading 0,92; H1 até 4,5rem; H2 até 3,75rem. Rótulos mono em caixa alta, eyebrow `// rótulo`, índices de seção `01 / vantagens`. |
| Elementos técnicos | Grid de fundo, cantoneiras (`corner-frame`), hachura (`hatch`), régua de 2px entre seções (`rule`), barra de status mono no rodapé, legendas `fig. 01`, cursor piscando no hero, três quadrados no chrome de janela. |
| Assimetria | Manchete do hero de ponta a ponta com o painel deslocado à direita; bento com célula laranja, célula invertida e célula deslocada; coluna do meio do catálogo desce 40px; tabela com coluna Crably em laranja. |
| Micro-animações | Levantar com sombra maior no hover e afundar no clique (stickers, botões, cards); varredura de sublinhado nos links; marquee laranja; carimbo na entrada de modais; stagger nos reveals. Tudo em CSS, com springs `linear()`; motion só nos modais, sheets, toasts, accordion e demos. |
| Contextos invertidos | `inverted` (tinta como fundo) e `brand-block` (laranja chapado) trocam os tokens por dentro, então stickers, bordas e textos filhos continuam corretos nos dois temas. |

## O que mudou no código

- `app/globals.css`: tokens, raios travados em `@theme` (não-inline, para o `demo-root` conseguir sobrescrever), utilitários `bar`, `panel`, `inverted`, `brand-block`, `lift`, `rule`, `hatch`, `corner-frame`, `tech-index`, `underline-sweep`, `cursor-blink`, `demo-root`. Removidos: glass, aurora, glow, spotlight, beam, gradient-text, hairline.
- Primitivos: Button (todas as variantes com borda e sombra dura), Card (variantes `bento | panel | inset | inverted | brand`, prop `index`), Badge quadrado, IconTile chapado, Tabs segmentado, Table com cabeçalho em tinta, Modal/Sheet/Toast em `panel`, ProjectStageStrip com nós quadrados, Avatar com borda, ThemeToggle em sticker, PageHeader com régua.
- Shell: sidebar e header sólidos com 2px; item ativo é um bloco laranja com sombra.
- Site público: Header, Footer, Hero, HeroVisual, TickerStrip, Vantagens, ComoFunciona, Comparacao, Avaliacoes, Sobre, FAQ, FinalCta, CatalogGrid, ProductCard, ProductDetail, auth layout, DemoFrame/DemoModal.
- Capturas do hero refeitas a partir de `/ds/app?hero=1`.

## Regras novas (resumo para o DESIGN_SYSTEM.md)

1. Uma cor vibrante: laranja é ação e destaque. Nada mais colorido no site público.
2. Toda superfície tem borda de 2px de tinta. Elevação é sombra dura, nunca difusa.
3. Nada redondo além de avatar e dot.
4. Manchetes enormes, rótulos mono. Um elemento técnico por região, no máximo dois.
5. Dentro de `inverted` ou `brand-block`, não usar classes de cor fixa: os tokens já viraram.
