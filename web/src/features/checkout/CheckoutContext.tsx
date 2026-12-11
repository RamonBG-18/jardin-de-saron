import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { todayISO } from '../../lib/format'
import { load, save } from '../../lib/storage'
import type { Order, OrderCreated } from '../../types'

export type CheckoutStep = 'cart' | 'details' | 'payment' | 'done'

/** Datos que el cliente llena; se recuerdan para su siguiente compra (excepto la tarjeta). */
export interface CheckoutDraft {
  name: string
  phone: string
  email: string
  delivery_date: string
  delivery_slot: string
  recipient_name: string
  street: string
  neighborhood: string
  postal_code: string
  references: string
  card_message: string
}

const EMPTY: CheckoutDraft = {
  name: '',
  phone: '',
  email: '',
  delivery_date: todayISO(),
  delivery_slot: '',
  recipient_name: '',
  street: '',
  neighborhood: '',
  postal_code: '',
  references: '',
  card_message: '',
}

const STORAGE_KEY = 'jds.checkout.v1'

interface CheckoutValue {
  step: CheckoutStep
  setStep: (s: CheckoutStep) => void
  draft: CheckoutDraft
  updateDraft: (patch: Partial<CheckoutDraft>) => void
  pending: OrderCreated | null
  setPending: (p: OrderCreated | null) => void
  completed: Order | null
  complete: (o: Order) => void
  reset: () => void
}

const CheckoutContext = createContext<CheckoutValue | null>(null)

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<CheckoutStep>('cart')
  const [draft, setDraft] = useState<CheckoutDraft>(() => {
    const saved = load<Partial<CheckoutDraft>>(STORAGE_KEY, {})
    const date = saved.delivery_date && saved.delivery_date >= todayISO() ? saved.delivery_date : todayISO()
    return { ...EMPTY, ...saved, delivery_date: date, card_message: '' }
  })
  const [pending, setPending] = useState<OrderCreated | null>(null)
  const [completed, setCompleted] = useState<Order | null>(null)

  useEffect(() => {
    const { card_message: _omit, ...rest } = draft
    void _omit
    save(STORAGE_KEY, rest)
  }, [draft])

  const updateDraft = useCallback((patch: Partial<CheckoutDraft>) => setDraft((d) => ({ ...d, ...patch })), [])

  const value = useMemo<CheckoutValue>(
    () => ({
      step,
      setStep,
      draft,
      updateDraft,
      pending,
      setPending,
      completed,
      complete: (o) => {
        setCompleted(o)
        setPending(null)
        setStep('done')
      },
      reset: () => {
        setCompleted(null)
        setPending(null)
        setDraft((d) => ({ ...d, card_message: '' }))
        setStep('cart')
      },
    }),
    [step, draft, updateDraft, pending, completed],
  )

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>
}

export function useCheckout(): CheckoutValue {
  const ctx = useContext(CheckoutContext)
  if (!ctx) throw new Error('useCheckout debe usarse dentro de <CheckoutProvider>')
  return ctx
}
