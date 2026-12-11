import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import { CardIcon, FlowerIcon, TruckIcon } from '../layout/icons'
import './PromiseStrip.scss'

const PROMISES = [
  { Icon: FlowerIcon, title: 'Flor fresca cada día', text: 'Armamos cada arreglo el día de tu pedido.' },
  { Icon: TruckIcon, title: 'Entrega en tu colonia', text: 'Llevamos tu pedido a cualquier punto de Ciudad Juárez.' },
  { Icon: CardIcon, title: 'Pago seguro', text: 'Paga con PayPal o con tarjeta de débito o crédito.' },
]

export function PromiseStrip() {
  return (
    <section className="promise-strip" id="como-pedir">
      <Container>
        <Row className="g-4">
          {PROMISES.map(({ Icon, title, text }) => (
            <Col md={4} key={title} className="promise-strip__item">
              <Icon />
              <div>
                <h2 className="promise-strip__title">{title}</h2>
                <p className="mb-0 text-body-secondary">{text}</p>
              </div>
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  )
}
