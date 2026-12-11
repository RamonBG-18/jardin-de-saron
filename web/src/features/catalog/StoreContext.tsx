import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { storeApi } from '../../api/store'
import type { Product, PublicConfig } from '../../types'

interface StoreState {
  config: PublicConfig | null
  products: Product[]
  loading: boolean
  error: string | null
}

const StoreContext = createContext<StoreState | null>(null)

/** Carga una sola vez la configuración pública y el catálogo. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>({ config: null, products: [], loading: true, error: null })

  useEffect(() => {
    let alive = true
    Promise.all([storeApi.config(), storeApi.products()])
      .then(([config, products]) => alive && setState({ config, products, loading: false, error: null }))
      .catch(() => alive && setState((s) => ({ ...s, loading: false, error: 'No pudimos cargar el catálogo. Recarga la página.' })))
    return () => {
      alive = false
    }
  }, [])

  return <StoreContext.Provider value={state}>{children}</StoreContext.Provider>
}

export function useStore(): StoreState {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore debe usarse dentro de <StoreProvider>')
  return ctx
}
