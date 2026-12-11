import { useMemo, useState } from 'react'
import type { Product } from '../../types'

export const ALL = 'Todos'

const normalize = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

/** Estado y lógica de filtrado del catálogo: categoría, ocasión y búsqueda. */
export function useCatalogFilter(products: Product[]) {
  const [category, setCategoryState] = useState(ALL)
  const [occasion, setOccasionState] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  const categories = useMemo(() => [ALL, ...new Set(products.map((p) => p.category))], [products])
  const occasions = useMemo(() => [...new Set(products.flatMap((p) => p.occasions))], [products])

  const visible = useMemo(() => {
    const q = normalize(search.trim())
    const list = products.filter(
      (p) =>
        (category === ALL || p.category === category) &&
        (!occasion || p.occasions.includes(occasion)) &&
        (!q || normalize(`${p.name} ${p.description} ${p.category}`).includes(q)),
    )
    if (category === ALL && !occasion && !q) return [...list].sort((a, b) => Number(b.featured) - Number(a.featured))
    return list
  }, [products, category, occasion, search])

  const title = search.trim() ? 'Resultados' : occasion ? `Para ${occasion.toLowerCase()}` : category === ALL ? 'Lo más pedido' : category

  return {
    category,
    occasion,
    search,
    categories,
    occasions,
    visible,
    title,
    setSearch,
    setCategory: (c: string) => {
      setCategoryState(c)
      setOccasionState(null)
      setSearch('')
    },
    toggleOccasion: (o: string) => {
      setOccasionState((cur) => (cur === o ? null : o))
      setCategoryState(ALL)
    },
  }
}
