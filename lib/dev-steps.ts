/** Sub-etapas do desenvolvimento (devProgress = índice da etapa atual). */
export const DEV_STEPS = [
  { key: 'design', label: 'Design e wireframe' },
  { key: 'frontend', label: 'Frontend' },
  { key: 'conteudo', label: 'Conteúdo e copywriting' },
  { key: 'qa', label: 'Revisão e testes' },
] as const

export type DevStepKey = (typeof DEV_STEPS)[number]['key']
