import { formatMoney } from '../../lib/format'
import type { DeliveryType } from '../../types'

interface Props {
  subtotalCents: number
  deliveryType?: DeliveryType
  deliveryFeeCents?: number
}

export function OrderTotals({ subtotalCents, deliveryType, deliveryFeeCents = 0 }: Props) {
  return (
    <dl className="order-totals">
      <dt>Subtotal</dt>
      <dd>{formatMoney(subtotalCents)}</dd>
      {deliveryType && (
        <>
          <dt>{deliveryType === 'delivery' ? 'Entrega a domicilio' : 'Recoger en tienda'}</dt>
          <dd>{deliveryFeeCents ? formatMoney(deliveryFeeCents) : 'Gratis'}</dd>
        </>
      )}
      <dt className="order-totals__total">Total</dt>
      <dd className="order-totals__total">{formatMoney(subtotalCents + deliveryFeeCents)}</dd>
    </dl>
  )
}
