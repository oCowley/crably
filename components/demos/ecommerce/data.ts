export type Category = 'Luminárias' | 'Vasos' | 'Têxteis'
export type Filter = 'Todos' | Category

export interface Product {
  id: string
  name: string
  price: number
  category: Category
  /** Gradiente da "foto": só a cor do cliente e tokens, sem imagem externa. */
  art: string
}

export const FILTERS: Filter[] = ['Todos', 'Luminárias', 'Vasos', 'Têxteis']

const art = (stop: number, angle = 135) =>
  `linear-gradient(${angle}deg, color-mix(in oklab, var(--demo-accent) ${stop}%, var(--surface)) 0%, var(--demo-accent) 100%)`

export const PRODUCTS: Product[] = [
  { id: 'lum-01', name: 'Luminária Aurora', price: 38900, category: 'Luminárias', art: art(35) },
  { id: 'vas-01', name: 'Vaso Terra Alta', price: 14900, category: 'Vasos', art: art(55, 160) },
  { id: 'tex-01', name: 'Manta Serra', price: 21900, category: 'Têxteis', art: art(25, 110) },
  { id: 'lum-02', name: 'Pendente Lume', price: 52900, category: 'Luminárias', art: art(70, 200) },
  { id: 'vas-02', name: 'Vaso Duna', price: 9900, category: 'Vasos', art: art(45, 90) },
  { id: 'tex-02', name: 'Almofada Areia', price: 8900, category: 'Têxteis', art: art(60, 150) },
]

export const formatBRL = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100)
