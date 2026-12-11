import type { Order, OrderCreate, OrderCreated, Product, PublicConfig } from '../types'
import { request } from './client'

export const storeApi = {
  config: () => request<PublicConfig>('/config'),
  products: () => request<Product[]>('/products'),
  createOrder: (data: OrderCreate) => request<OrderCreated>('/orders', { method: 'POST', body: JSON.stringify(data) }),
  captureOrder: (folio: string) => request<Order>(`/orders/${encodeURIComponent(folio)}/capture`, { method: 'POST' }),
}
