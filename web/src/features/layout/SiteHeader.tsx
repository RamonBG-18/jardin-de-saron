import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import Form from 'react-bootstrap/Form'
import { useCart } from '../cart/CartContext'
import { BagIcon } from './icons'
import './SiteHeader.scss'

interface Props {
  search: string
  onSearch: (value: string) => void
}

export function SiteHeader({ search, onSearch }: Props) {
  const { count, open } = useCart()
  return (
    <header className="site-header">
      <Container className="site-header__inner">
        <a href="/" className="site-header__logo">
          Jardín de Sarón
        </a>
        <Form className="site-header__search" role="search" onSubmit={(e) => e.preventDefault()}>
          <Form.Control
            type="search"
            placeholder="Buscar rosas, girasoles, orquídeas…"
            aria-label="Buscar arreglos"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </Form>
        <Button variant="primary" className="site-header__cart" onClick={open} aria-label={`Abrir carrito, ${count} artículos`}>
          <BagIcon />
          <span className="d-none d-sm-inline">Carrito</span>
          <Badge bg="light" text="dark" pill>
            {count}
          </Badge>
        </Button>
      </Container>
    </header>
  )
}
