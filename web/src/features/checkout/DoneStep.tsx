import Button from 'react-bootstrap/Button'
import ListGroup from 'react-bootstrap/ListGroup'
import { formatDate, formatMoney } from '../../lib/format'
import { useCart } from '../cart/CartContext'
import { useCheckout } from './CheckoutContext'
import { OrderTotals } from './OrderTotals'

export function DoneStep() {
  const { completed: order, reset } = useCheckout()
  const { close } = useCart()
  if (!order) return null

  return (
    <div className="checkout-step">
      <div className="checkout-step__body text-center">
        <svg width="72" height="72" viewBox="0 0 80 80" aria-hidden="true" className="mb-2">
          <circle cx="40" cy="40" r="38" fill="#2f6b3a" />
          <path d="M22 41 l12 12 l24 -26" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3 className="h2 text-success">Gracias, {order.customer_name}</h3>
        <p className="fs-4 fw-bold text-primary mb-1">Folio {order.folio}</p>
        <p className="text-body-secondary">Guarda tu folio. Enviaremos la confirmación a {order.customer_email}.</p>
        <ListGroup className="text-start my-3">
          {order.items.map((i) => (
            <ListGroup.Item key={i.product_id} className="d-flex justify-content-between">
              <span>{i.quantity} × {i.product_name}</span>
              <span>{formatMoney(i.unit_price_cents * i.quantity)}</span>
            </ListGroup.Item>
          ))}
        </ListGroup>
        <p className="text-start">
          {order.delivery_type === 'delivery' ? 'Entrega a domicilio' : 'Recoger en tienda'}: {formatDate(order.delivery_date)}, {order.delivery_slot}
        </p>
      </div>
      <div className="checkout-step__footer">
        <OrderTotals subtotalCents={order.subtotal_cents} deliveryType={order.delivery_type} deliveryFeeCents={order.delivery_fee_cents} />
        <Button className="w-100" onClick={() => { reset(); close() }}>Seguir comprando</Button>
      </div>
    </div>
  )
}
