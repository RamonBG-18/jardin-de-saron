import { useState, type FormEvent } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import { storeApi } from '../../api/store'
import { formatMoney, todayISO } from '../../lib/format'
import type { OrderCreate } from '../../types'
import { useCart } from '../cart/CartContext'
import { useStore } from '../catalog/StoreContext'
import { useCheckout, type CheckoutDraft } from './CheckoutContext'
import { OrderTotals } from './OrderTotals'

function validate(d: CheckoutDraft, delivery: boolean): string | null {
  if (d.name.trim().length < 2) return 'Escribe tu nombre.'
  if (d.phone.replace(/\D/g, '').length < 10) return 'El teléfono debe tener 10 dígitos.'
  if (!/^\S+@\S+\.\S+$/.test(d.email)) return 'Revisa tu correo.'
  if (!d.delivery_date || d.delivery_date < todayISO()) return 'Elige una fecha de hoy en adelante.'
  if (delivery) {
    if (d.recipient_name.trim().length < 2) return 'Escribe quién recibe.'
    if (d.street.trim().length < 3) return 'Escribe calle y número.'
    if (d.neighborhood.trim().length < 2) return 'Escribe la colonia.'
    if (!/^\d{5}$/.test(d.postal_code)) return 'El código postal debe tener 5 dígitos.'
  }
  return null
}

export function DetailsStep() {
  const { config } = useStore()
  const cart = useCart()
  const { draft, updateDraft, setStep, setPending } = useCheckout()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const slots = config?.delivery_slots ?? []
  const slot = draft.delivery_slot || slots[0] || ''
  const isDelivery = cart.deliveryType === 'delivery'

  const field = (key: keyof CheckoutDraft) => ({
    value: draft[key],
    onChange: (e: { target: { value: string } }) => updateDraft({ [key]: e.target.value }),
  })

  async function submit(e: FormEvent) {
    e.preventDefault()
    const problem = validate(draft, isDelivery)
    if (problem) return setError(problem)
    setError(null)
    setBusy(true)
    const payload: OrderCreate = {
      items: cart.lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
      customer: { name: draft.name, phone: draft.phone, email: draft.email },
      delivery_type: cart.deliveryType,
      delivery_date: draft.delivery_date,
      delivery_slot: slot,
      address: isDelivery
        ? { recipient_name: draft.recipient_name, street: draft.street, neighborhood: draft.neighborhood, postal_code: draft.postal_code, references: draft.references || undefined }
        : null,
      card_message: draft.card_message || undefined,
    }
    try {
      setPending(await storeApi.createOrder(payload))
      setStep('payment')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos crear tu pedido.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Form className="checkout-step" onSubmit={submit} noValidate>
      <div className="checkout-step__body">
        <fieldset className="mb-4">
          <legend className="h5">¿Cómo lo recibes?</legend>
          <Form.Check type="radio" id="dt-delivery" name="delivery_type" className="option-card"
            label={<><strong>Entrega a domicilio, +{formatMoney(config?.delivery_fee_cents ?? 0)}</strong><span className="d-block small text-body-secondary">Lo llevamos a la dirección que nos indiques en Ciudad Juárez.</span></>}
            checked={isDelivery} onChange={() => cart.setDeliveryType('delivery')} />
          <Form.Check type="radio" id="dt-pickup" name="delivery_type" className="option-card"
            label={<><strong>Recoger en tienda, gratis</strong><span className="d-block small text-body-secondary">Pasas por tu pedido a Jardín de Sarón.</span></>}
            checked={!isDelivery} onChange={() => cart.setDeliveryType('pickup')} />
        </fieldset>

        <fieldset className="mb-4">
          <legend className="h5">Tus datos</legend>
          <Form.Group className="mb-2" controlId="co-name"><Form.Label>Nombre completo</Form.Label><Form.Control autoComplete="name" {...field('name')} /></Form.Group>
          <Row className="g-2">
            <Col sm><Form.Group controlId="co-phone"><Form.Label>Teléfono</Form.Label><Form.Control type="tel" autoComplete="tel" {...field('phone')} /></Form.Group></Col>
            <Col sm><Form.Group controlId="co-email"><Form.Label>Correo</Form.Label><Form.Control type="email" autoComplete="email" {...field('email')} /></Form.Group></Col>
          </Row>
          <Row className="g-2 mt-0">
            <Col sm><Form.Group controlId="co-date"><Form.Label>Fecha</Form.Label><Form.Control type="date" min={todayISO()} {...field('delivery_date')} /></Form.Group></Col>
            <Col sm><Form.Group controlId="co-slot"><Form.Label>Horario</Form.Label>
              <Form.Select value={slot} onChange={(e) => updateDraft({ delivery_slot: e.target.value })}>
                {slots.map((s) => <option key={s}>{s}</option>)}
              </Form.Select></Form.Group></Col>
          </Row>
        </fieldset>

        {isDelivery && (
          <fieldset className="mb-4">
            <legend className="h5">Dirección de entrega</legend>
            <Form.Group className="mb-2" controlId="co-recipient"><Form.Label>¿Quién recibe?</Form.Label><Form.Control {...field('recipient_name')} /></Form.Group>
            <Form.Group className="mb-2" controlId="co-street"><Form.Label>Calle y número</Form.Label><Form.Control autoComplete="address-line1" {...field('street')} /></Form.Group>
            <Row className="g-2">
              <Col sm={7}><Form.Group controlId="co-colonia"><Form.Label>Colonia</Form.Label><Form.Control {...field('neighborhood')} /></Form.Group></Col>
              <Col sm={5}><Form.Group controlId="co-cp"><Form.Label>Código postal</Form.Label><Form.Control inputMode="numeric" maxLength={5} autoComplete="postal-code" {...field('postal_code')} /></Form.Group></Col>
            </Row>
            <Form.Group className="mt-2" controlId="co-ref"><Form.Label>Referencias</Form.Label><Form.Control placeholder="Color de la casa, entre calles…" {...field('references')} /></Form.Group>
            <Form.Text>Ciudad Juárez, Chihuahua</Form.Text>
          </fieldset>
        )}

        <Form.Group controlId="co-msg">
          <Form.Label className="h5">Mensaje para la tarjeta <span className="small fw-normal text-body-secondary">(opcional)</span></Form.Label>
          <Form.Control as="textarea" rows={2} maxLength={200} {...field('card_message')} />
        </Form.Group>
      </div>

      <div className="checkout-step__footer">
        {error && <Alert variant="danger" className="py-2">{error}</Alert>}
        <OrderTotals subtotalCents={cart.subtotalCents} deliveryType={cart.deliveryType} deliveryFeeCents={cart.deliveryFeeCents} />
        <Row className="g-2">
          <Col xs={5}><Button variant="outline-primary" className="w-100" onClick={() => setStep('cart')}>Carrito</Button></Col>
          <Col xs={7}><Button type="submit" className="w-100" disabled={busy}>{busy ? 'Creando pedido…' : 'Ir a pagar'}</Button></Col>
        </Row>
      </div>
    </Form>
  )
}
