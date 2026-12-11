export type ProductArtStyle = 'bouquet' | 'box' | 'pot' | 'wreath'

export interface Product {
  id: string
  name: string
  description: string
  category: string
  occasions: string[]
  price_cents: number
  image_url: string | null
  art: { style?: ProductArtStyle; colors?: string[] }
  featured: boolean
}

export interface AdminProduct extends Product {
  active: boolean
  sort_order: number
}

export type PaymentMode = 'mock' | 'sandbox' | 'live'

export interface PublicConfig {
  payment_mode: PaymentMode
  paypal_client_id: string
  currency: string
  delivery_fee_cents: number
  delivery_slots: string[]
}

export type DeliveryType = 'delivery' | 'pickup'

export type OrderStatus =
  | 'pending_payment'
  | 'paid'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'

export interface Address {
  recipient_name: string
  street: string
  neighborhood: string
  postal_code: string
  references?: string
}

export interface OrderCreate {
  items: { product_id: string; quantity: number }[]
  customer: { name: string; phone: string; email: string }
  delivery_type: DeliveryType
  delivery_date: string
  delivery_slot: string
  address: Address | null
  card_message?: string
}

export interface OrderItem {
  product_id: string
  product_name: string
  unit_price_cents: number
  quantity: number
}

export interface Order {
  folio: string
  status: OrderStatus
  customer_name: string
  customer_email: string
  delivery_type: DeliveryType
  delivery_date: string
  delivery_slot: string
  subtotal_cents: number
  delivery_fee_cents: number
  total_cents: number
  currency: string
  items: OrderItem[]
}

export interface AdminOrder extends Order {
  customer_phone: string
  recipient_name: string | null
  street: string | null
  neighborhood: string | null
  postal_code: string | null
  address_references: string | null
  card_message: string | null
  payment_provider: string
  payment_capture_id: string | null
  paid_at: string | null
  created_at: string
}

export interface OrderCreated {
  order: Order
  payment: { provider: string; provider_order_id: string }
}
