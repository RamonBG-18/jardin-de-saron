import Container from 'react-bootstrap/Container'
import Nav from 'react-bootstrap/Nav'
import './CategoryBar.scss'

interface Props {
  categories: string[]
  active: string | null
  onSelect: (c: string) => void
}

export function CategoryBar({ categories, active, onSelect }: Props) {
  return (
    <nav className="category-bar" aria-label="Categorías">
      <Container>
        <Nav variant="pills" className="category-bar__list" activeKey={active ?? undefined} onSelect={(k) => k && onSelect(k)}>
          {categories.map((c) => (
            <Nav.Item key={c}>
              <Nav.Link eventKey={c} href="#catalogo">
                {c}
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>
      </Container>
    </nav>
  )
}
