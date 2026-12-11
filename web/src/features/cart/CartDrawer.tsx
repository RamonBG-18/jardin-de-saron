import Offcanvas from 'react-bootstrap/Offcanvas'
import { CartStep } from '../checkout/CartStep'
import { useCheckout, type CheckoutStep } from '../checkout/CheckoutContext'
import { DetailsStep } from '../checkout/DetailsStep'
import { DoneStep } from '../checkout/DoneStep'
import { PaymentStep } from '../checkout/PaymentStep'
import { useCart } from './CartContext'
import './CartDrawer.scss'

const TITLES: Record<CheckoutStep, string> = {
  cart: 'Tu carrito',
  details: 'Datos del pedido',
  payment: 'Pago',
  done: '¡Pedido recibido!',
}

export function CartDrawer() {
  const { isOpen, close } = useCart()
  const { step } = useCheckout()

  return (
    <Offcanvas show={isOpen} onHide={close} placement="end" className="cart-drawer" aria-labelledby="cart-drawer-title">
      <Offcanvas.Header closeButton closeLabel="Cerrar">
        <Offcanvas.Title id="cart-drawer-title" as="h2">{TITLES[step]}</Offcanvas.Title>
      </Offcanvas.Header>
      <Offcanvas.Body className="p-0">
        {step === 'cart' && <CartStep />}
        {step === 'details' && <DetailsStep />}
        {step === 'payment' && <PaymentStep />}
        {step === 'done' && <DoneStep />}
      </Offcanvas.Body>
    </Offcanvas>
  )
}
