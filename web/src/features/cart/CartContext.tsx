import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { load, save } from '../../lib/storage'
import type { DeliveryType, Product } from '../../types'
import { useStore } from '../catalog/StoreContext'

type Quantities = Record<string, number>

type Action =
  | { type: 'add'; id: string }
  | { type: 'set'; id: string; qty: number }
  | { type: 'clear' }

function reducer(state: Quantities, action: Action): Quantities {
  switch (action.type) {
    case 'add':
      return { ...state, [action.id]: (state[action.id] ?? 0) + 1 }
    case 'set': {
      const next = { ...state }
      if (action.qty <= 0) delete next[action.id]
      else next[action.id] = Math.min(action.qty, 50)
      return next
    }
    case 'clear':
      return {}
  }
}

export interface CartLine {
  product: Product
  quantity: number
}

interface CartValue {
  lines: CartLine[]
  count: number
  subtotalCents: number
  deliveryType: DeliveryType
  deliveryFeeCents: number
  totalCents: number
  isOpen: boolean
  add: (id: string) => void
  setQuantity: (id: string, qty: number) => void
  clear: () => void
  setDeliveryType: (t: DeliveryType) => void
  open: () => void
  close: () => void
}

const CartContext = createContext<CartValue | null>(null)
const STORAGE_KEY = 'jds.cart.v1'

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, config } = useStore()
  const [quantities, dispatch] = useReducer(reducer, undefined, () => load<Quantities>(STORAGE_KEY, {}))
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery')
  const [isOpen, setOpen] = useState(false)

  useEffect(() => save(STORAGE_KEY, quantities), [quantities])

  const add = useCallback((id: string) => dispatch({ type: 'add', id }), [])
  const setQuantity = useCallback((id: string, qty: number) => dispatch({ type: 'set', id, qty }), [])
  const clear = useCallback(() => dispatch({ type: 'clear' }), [])

  const value = useMemo<CartValue>(() => {
    const byId = new Map(products.map((p) => [p.id, p]))
    const lines = Object.entries(quantities).flatMap(([id, quantity]) => {
      const product = byId.get(id)
      return product ? [{ product, quantity }] : []
    })
    const subtotalCents = lines.reduce((s, l) => s + l.product.price_cents * l.quantity, 0)
    const deliveryFeeCents = deliveryType === 'delivery' ? (config?.delivery_fee_cents ?? 0) : 0
    return {
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotalCents,
      deliveryType,
      deliveryFeeCents,
      totalCents: subtotalCents + deliveryFeeCents,
      isOpen,
      add,
      setQuantity,
      clear,
      setDeliveryType,
      open: () => setOpen(true),
      close: () => setOpen(false),
    }
  }, [products, quantities, deliveryType, config, isOpen, add, setQuantity, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}
