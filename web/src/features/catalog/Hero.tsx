import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'
import { todayISO } from '../../lib/format'
import type { DeliveryType } from '../../types'
import { useCart } from '../cart/CartContext'
import { useCheckout } from '../checkout/CheckoutContext'
import { HeroBouquet } from './HeroBouquet'
import './Hero.scss'

export function Hero() {
  const { deliveryType, setDeliveryType } = useCart()
  const { draft, updateDraft } = useCheckout()

  return (
    <section className="hero">
      <Container>
        <Row className="align-items-center g-4">
          <Col lg={6}>
            <h1 className="hero__title">Flores frescas en Ciudad Juárez, a tu puerta o listas en tienda</h1>
            <p className="hero__lead">Elige tu arreglo, paga en línea con PayPal o tarjeta y lo preparamos el mismo día.</p>
            <Form
              className="hero__finder"
              onSubmit={(e) => {
                e.preventDefault()
                document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <Row className="g-2 align-items-end">
                <Col sm>
                  <Form.Label htmlFor="hero-delivery">¿Cómo lo recibes?</Form.Label>
                  <Form.Select id="hero-delivery" value={deliveryType} onChange={(e) => setDeliveryType(e.target.value as DeliveryType)}>
                    <option value="delivery">A domicilio</option>
                    <option value="pickup">Recoger en tienda</option>
                  </Form.Select>
                </Col>
                <Col sm>
                  <Form.Label htmlFor="hero-date">Fecha de entrega</Form.Label>
                  <Form.Control id="hero-date" type="date" min={todayISO()} value={draft.delivery_date} onChange={(e) => updateDraft({ delivery_date: e.target.value })} />
                </Col>
                <Col sm="auto">
                  <Button type="submit" className="w-100">Ver arreglos</Button>
                </Col>
              </Row>
            </Form>
          </Col>
          <Col lg={6} className="text-center">
            <HeroBouquet />
          </Col>
        </Row>
      </Container>
    </section>
  )
}
