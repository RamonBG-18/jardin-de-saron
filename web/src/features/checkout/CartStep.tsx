import Button from 'react-bootstrap/Button'
import ListGroup from 'react-bootstrap/ListGroup'
import { formatMoney } from '../../lib/format'
import { useCart } from '../cart/CartContext'
import { ProductArt } from '../catalog/ProductArt'
import { useCheckout } from './CheckoutContext'
import { OrderTotals } from './OrderTotals'

export function CartStep() {
  const { lines, setQuantity, subtotalCents, close } = useCart()
  const { setStep } = useCheckout()

  if (!lines.length) {
    return (
      <div className="text-center py-5">
        <p>Tu carrito está vacío.</p>
        <Button variant="outline-primary" onClick={close}>Ver catálogo</Button>
      </div>
    )
  }

  return (
    <div className="checkout-step">
      <ListGroup variant="flush" className="checkout-step__body">
        {lines.map(({ product, quantity }) => (
          <ListGroup.Item key={product.id} className="cart-line">
            <ProductArt product={product} className="cart-line__art" />
            <div className="cart-line__info">
              <div className="fw-bold">{product.name}</div>
              <div className="small text-body-secondary">{formatMoney(product.price_cents)} c/u</div>
            </div>
            <div className="cart-line__qty" role="group" aria-label={`Cantidad de ${product.name}`}>
              <Button variant="outline-secondary" size="sm" onClick={() => setQuantity(product.id, quantity - 1)} aria-label="Quitar uno">−</Button>
              <span>{quantity}</span>
              <Button variant="outline-secondary" size="sm" onClick={() => setQuantity(product.id, quantity + 1)} aria-label="Agregar uno">+</Button>
            </div>
          </ListGroup.Item>
        ))}
      </ListGroup>
      <div className="checkout-step__footer">
        <OrderTotals subtotalCents={subtotalCents} />
        <Button className="w-100" size="lg" onClick={() => setStep('details')}>Continuar</Button>
      </div>
    </div>
  )
}
