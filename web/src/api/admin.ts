import type { AdminOrder, AdminProduct, OrderStatus } from '../types'
import { request } from './client'

type ProductPatch = Partial<Pick<AdminProduct, 'price_cents' | 'active' | 'featured' | 'name' | 'description'>>

export const adminApi = {
  orders: (token: string, status?: OrderStatus) =>
    request<AdminOrder[]>(`/admin/orders${status ? `?status=${status}` : ''}`, { token }),
  setStatus: (token: string, folio: string, status: OrderStatus) =>
    request<AdminOrder>(`/admin/orders/${encodeURIComponent(folio)}`, { method: 'PATCH', token, body: JSON.stringify({ status }) }),
  products: (token: string) => request<AdminProduct[]>('/admin/products', { token }),
  updateProduct: (token: string, id: string, data: ProductPatch) =>
    request<AdminProduct>(`/admin/products/${encodeURIComponent(id)}`, { method: 'PATCH', token, body: JSON.stringify(data) }),
}
