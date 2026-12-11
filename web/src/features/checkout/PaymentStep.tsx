import { useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'
import { PayPalButtons, PayPalScriptProvider, usePayPalScriptReducer } from '@paypal/react-paypal-js'
import { storeApi } from '../../api/store'
import { useCart } from '../cart/CartContext'
import { useStore } from '../catalog/StoreContext'
import { useCheckout } from './CheckoutContext'
import { OrderTotals } from './OrderTotals'

function PayPalLoading() {
  const [{ isPending, isRejected }] = usePayPalScriptReducer()
  if (isRejected) return <Alert variant="danger">No se pudo cargar PayPal. Revisa tu conexión e intenta de nuevo.</Alert>
  return isPending ? <div className="text-center py-3"><Spinner animation="border" size="sm" /> Cargando PayPal…</div> : null
}

export function PaymentStep() {
  const { config } = useStore()
  const cart = useCart()
  const { pending, setStep, complete } = useCheckout()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!pending || !config) return null
  const { order, payment } = pending

  async function capture() {
    setBusy(true)
    setError(null)
    try {
      const paid = await storeApi.captureOrder(order.folio)
      cart.clear()
      complete(paid)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'El pago no se completó.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="checkout-step">
      <div className="checkout-step__body">
        <p className="text-body-secondary">Pedido <strong>{order.folio}</strong>. Elige cómo pagar:</p>
        {config.payment_mode !== 'live' && (
          <Alert variant="warning" className="small">
            <strong>Modo de prueba.</strong> No se cobra dinero real.
          </Alert>
        )}

        {payment.provider === 'mock' ? (
          <div className="d-grid gap-2">
            <Button variant="accent" size="lg" disabled={busy} onClick={capture}>Pagar con PayPal (simulado)</Button>
            <Button variant="dark" size="lg" disabled={busy} onClick={capture}>Pagar con tarjeta (simulado)</Button>
          </div>
        ) : (
          <PayPalScriptProvider
            options={{ clientId: config.paypal_client_id, currency: config.currency, intent: 'capture', locale: 'es_MX', components: 'buttons', enableFunding: 'card' }}
          >
            <PayPalLoading />
            <PayPalButtons
              style={{ layout: 'vertical', shape: 'pill', label: 'pay' }}
              disabled={busy}
              createOrder={async () => payment.provider_order_id}
              onApprove={async () => capture()}
              onError={() => setError('PayPal no pudo procesar el pago. Intenta con otro método.')}
            />
          </PayPalScriptProvider>
        )}
        {busy && <div className="text-center mt-3"><Spinner animation="border" size="sm" /> Confirmando pago…</div>}
      </div>

      <div className="checkout-step__footer">
        {error && <Alert variant="danger" className="py-2">{error}</Alert>}
        <OrderTotals subtotalCents={order.subtotal_cents} deliveryType={order.delivery_type} deliveryFeeCents={order.delivery_fee_cents} />
        <Button variant="outline-primary" className="w-100" onClick={() => setStep('details')} disabled={busy}>Volver a mis datos</Button>
      </div>
    </div>
  )
}
