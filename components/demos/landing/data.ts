export type Theme = 'light' | 'dark'

/** Paleta do site simulado (não é a da Crably). Hex só aqui, por design. */
export const PALETTES: Record<Theme, Record<string, string>> = {
  light: {
    '--d-bg': '#FAFAFA',
    '--d-surface': '#FFFFFF',
    '--d-fg': '#0A0A0A',
    '--d-muted': '#737373',
    '--d-border': 'rgba(0,0,0,0.08)',
  },
  dark: {
    '--d-bg': '#0B0B0B',
    '--d-surface': '#141414',
    '--d-fg': '#F5F5F5',
    '--d-muted': '#8A8A8A',
    '--d-border': 'rgba(255,255,255,0.08)',
  },
}

export const PROJECTS = [
  { name: 'Casa Costeira', city: 'Florianópolis, SC', stop: 30, angle: 135 },
  { name: 'Escritório Vale', city: 'Blumenau, SC', stop: 60, angle: 200 },
  { name: 'Apartamento Mar', city: 'Balneário Camboriú, SC', stop: 45, angle: 90 },
]

export const STEPS = [
  { title: 'Conversa inicial', desc: 'Entendemos o uso do espaço, o orçamento e o prazo.' },
  { title: 'Projeto', desc: 'Plantas, materiais e um render por ambiente.' },
  { title: 'Acompanhamento', desc: 'Visitas à obra até a entrega das chaves.' },
]

export const art = (stop: number, angle: number) =>
  `linear-gradient(${angle}deg, color-mix(in oklab, var(--demo-accent) ${stop}%, var(--d-surface)) 0%, var(--demo-accent) 100%)`
