import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import { formatMoney } from '../../lib/format'
import type { Product } from '../../types'
import { useCart } from '../cart/CartContext'
import { ProductArt } from './ProductArt'
import './ProductCard.scss'

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart()
  return (
    <Card className="product-card h-100">
      {product.featured && (
        <Badge bg="accent" text="dark" className="product-card__badge">
          Favorito
        </Badge>
      )}
      <div className="product-card__media">
        <ProductArt product={product} className="product-card__art" />
      </div>
      <Card.Body className="d-flex flex-column">
        <Card.Title as="h3" className="product-card__title">
          {product.name}
        </Card.Title>
        <Card.Text className="text-body-secondary small flex-grow-1">{product.description}</Card.Text>
        <div className="d-flex align-items-center justify-content-between gap-2">
          <span className="product-card__price">{formatMoney(product.price_cents)}</span>
          <Button variant="outline-primary" size="sm" onClick={() => add(product.id)} aria-label={`Agregar ${product.name} al carrito`}>
            Agregar
          </Button>
        </div>
      </Card.Body>
    </Card>
  )
}
