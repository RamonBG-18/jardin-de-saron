import Alert from 'react-bootstrap/Alert'
import Col from 'react-bootstrap/Col'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Spinner from 'react-bootstrap/Spinner'
import type { Product } from '../../types'
import { ProductCard } from './ProductCard'

interface Props {
  title: string
  products: Product[]
  loading: boolean
  error: string | null
}

export function ProductGrid({ title, products, loading, error }: Props) {
  return (
    <section id="catalogo" className="py-5" aria-live="polite">
      <Container>
        <div className="d-flex justify-content-between align-items-baseline flex-wrap gap-2 mb-3">
          <h2 className="section-title mb-0">{title}</h2>
          {!loading && <span className="text-body-secondary small">{products.length} {products.length === 1 ? 'arreglo' : 'arreglos'}</span>}
        </div>
        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" variant="primary" role="status">
              <span className="visually-hidden">Cargando catálogo…</span>
            </Spinner>
          </div>
        )}
        {error && <Alert variant="danger">{error}</Alert>}
        {!loading && !error && products.length === 0 && (
          <Alert variant="blush" className="border">No encontramos arreglos con esa búsqueda. Prueba otra palabra o elige una categoría.</Alert>
        )}
        <Row xs={1} sm={2} lg={3} xl={4} className="g-4">
          {products.map((p) => (
            <Col key={p.id}>
              <ProductCard product={p} />
            </Col>
          ))}
        </Row>
      </Container>
    </section>
  )
}
