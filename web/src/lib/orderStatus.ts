import type { DeliveryType, OrderStatus } from '../types'

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'Pendiente de pago',
  paid: 'Pagado',
  preparing: 'En preparación',
  ready_for_pickup: 'Listo para recoger',
  out_for_delivery: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

export const STATUS_VARIANT: Record<OrderStatus, string> = {
  pending_payment: 'secondary',
  paid: 'primary',
  preparing: 'warning',
  ready_for_pickup: 'info',
  out_for_delivery: 'info',
  delivered: 'success',
  cancelled: 'dark',
}

/** Siguientes estados posibles (las mismas reglas que valida la API). */
export function nextStatuses(status: OrderStatus, delivery: DeliveryType): OrderStatus[] {
  switch (status) {
    case 'paid':
      return ['preparing', 'cancelled']
    case 'preparing':
      return [delivery === 'delivery' ? 'out_for_delivery' : 'ready_for_pickup', 'cancelled']
    case 'ready_for_pickup':
    case 'out_for_delivery':
      return ['delivered']
    default:
      return []
  }
}
