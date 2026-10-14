export type Category = 'Cidade' | 'Cultura' | 'Economia' | 'Esporte'
export type Filter = 'Todos' | Category

export interface Article {
  id: string
  title: string
  excerpt: string
  category: Category
  author: string
  readMinutes: number
  stop: number
  body: string[]
}

export const FILTERS: Filter[] = ['Todos', 'Cidade', 'Cultura', 'Economia', 'Esporte']

export const ARTICLES: Article[] = [
  {
    id: 'a1',
    title: 'Nova ciclovia liga o centro de Gramado ao Lago Negro',
    excerpt: 'Trecho de 4,2 km deve ficar pronto antes da alta temporada de inverno.',
    category: 'Cidade',
    author: 'Letícia Brandão',
    readMinutes: 4,
    stop: 30,
    body: [
      'A prefeitura confirmou nesta semana o cronograma da ciclovia que vai conectar a Rua Coberta ao Lago Negro. A obra começa pelo trecho da Avenida das Hortênsias.',
      'Comerciantes da região pediram que o fluxo de ônibus de turismo seja mantido durante a obra. A secretaria de mobilidade promete desvios sinalizados.',
    ],
  },
  {
    id: 'a2',
    title: 'Festival de Cinema abre inscrições para curtas da serra',
    excerpt: 'Mostra regional terá júri popular e prêmio de R$ 15 mil para o melhor filme.',
    category: 'Cultura',
    author: 'Rodrigo Casagrande',
    readMinutes: 3,
    stop: 55,
    body: [
      'Pela primeira vez, a mostra competitiva reserva uma categoria para produções feitas nos municípios da serra gaúcha.',
      'As inscrições vão até o fim do mês e os filmes selecionados serão exibidos no Palácio dos Festivais.',
    ],
  },
  {
    id: 'a3',
    title: 'Vinícolas de Bento registram safra 12% maior',
    excerpt: 'Clima seco no verão favoreceu as uvas finas, segundo a cooperativa.',
    category: 'Economia',
    author: 'Marina Dalcanale',
    readMinutes: 5,
    stop: 45,
    body: [
      'O volume colhido supera a média dos últimos cinco anos e deve reduzir o preço do vinho de mesa no segundo semestre.',
      'Produtores menores, no entanto, relatam dificuldade para contratar mão de obra na colheita.',
    ],
  },
  {
    id: 'a4',
    title: 'Equipe de Canela vence estadual de vôlei sub-17',
    excerpt: 'Final contra Caxias foi decidida no tie-break, com ginásio lotado.',
    category: 'Esporte',
    author: 'Fábio Zanotto',
    readMinutes: 2,
    stop: 65,
    body: ['O time canelense chegou à final invicto e agora disputa a vaga para o brasileiro de seleções estaduais.', 'A prefeitura prometeu reformar o ginásio municipal até o fim do ano.'],
  },
  {
    id: 'a5',
    title: 'Mercado público ganha feira de produtores aos sábados',
    excerpt: 'Trinta famílias da região vendem queijos, geleias e hortaliças direto ao consumidor.',
    category: 'Cidade',
    author: 'Letícia Brandão',
    readMinutes: 3,
    stop: 25,
    body: ['A feira funciona das 8h às 13h e aceita pagamento por PIX em todas as bancas.', 'A organização quer incluir oficinas de culinária a partir do próximo mês.'],
  },
  {
    id: 'a6',
    title: 'Orquestra jovem apresenta concerto gratuito na igreja matriz',
    excerpt: 'Programa inclui Villa-Lobos e composições de músicos locais.',
    category: 'Cultura',
    author: 'Rodrigo Casagrande',
    readMinutes: 2,
    stop: 70,
    body: ['O concerto marca os dez anos do projeto que atende 120 alunos da rede pública.', 'A entrada é gratuita, com doação de agasalhos sugerida.'],
  },
  {
    id: 'a7',
    title: 'Hotelaria prevê ocupação recorde no inverno',
    excerpt: 'Reservas para julho já superam o ano passado em 18%, diz sindicato.',
    category: 'Economia',
    author: 'Marina Dalcanale',
    readMinutes: 4,
    stop: 40,
    body: ['O crescimento vem principalmente de turistas de São Paulo e Minas Gerais.', 'Pousadas menores pedem linhas de crédito para reformas antes da temporada.'],
  },
  {
    id: 'a8',
    title: 'Corrida de montanha terá percurso novo em 2027',
    excerpt: 'Trajeto de 21 km passa por trilhas do Parque do Caracol.',
    category: 'Esporte',
    author: 'Fábio Zanotto',
    readMinutes: 3,
    stop: 50,
    body: ['A organização limitou as vagas a 800 atletas para preservar as trilhas.', 'As inscrições abrem em agosto, com lote promocional para moradores.'],
  },
]

export const art = (stop: number) =>
  `linear-gradient(135deg, color-mix(in oklab, var(--demo-accent) ${stop}%, var(--surface)) 0%, var(--demo-accent) 100%)`
