import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import { useCart } from '../cart/CartContext'
import './SiteFooter.scss'

const PAYMENT_METHODS = ['PayPal', 'Visa', 'Mastercard', 'American Express']

export function SiteFooter() {
  const { open } = useCart()
  return (
    <footer className="site-footer" id="contacto">
      <Container>
        <Row className="g-4">
          <Col md={3}>
            <h2 className="site-footer__title">Jardín de Sarón</h2>
            <p>Florería en Ciudad Juárez, Chihuahua.</p>
            <p className="mb-0">Dirección y horario: por confirmar</p>
          </Col>
          <Col sm={6} md={3}>
            <h2 className="site-footer__title">Ayuda</h2>
            <ul className="list-unstyled">
              <li><a href="#como-pedir">Cómo pedir</a></li>
              <li><a href="#como-pedir">Envíos y costos</a></li>
              <li><a href="#como-pedir">Formas de pago</a></li>
            </ul>
          </Col>
          <Col sm={6} md={3}>
            <h2 className="site-footer__title">Mi pedido</h2>
            <ul className="list-unstyled">
              <li><button type="button" className="btn btn-link p-0 site-footer__link" onClick={open}>Ver mi carrito</button></li>
              <li>¿Dudas? Llámanos con tu folio.</li>
            </ul>
          </Col>
          <Col md={3}>
            <h2 className="site-footer__title">Contacto</h2>
            <p className="mb-0">Teléfono y WhatsApp: por confirmar</p>
          </Col>
        </Row>
        <div className="site-footer__payments">
          <span>Aceptamos</span>
          {PAYMENT_METHODS.map((m) => (
            <span key={m} className="site-footer__pay">{m}</span>
          ))}
        </div>
      </Container>
    </footer>
  )
}
