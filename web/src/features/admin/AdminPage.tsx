import Button from 'react-bootstrap/Button'
import Container from 'react-bootstrap/Container'
import Navbar from 'react-bootstrap/Navbar'
import Tab from 'react-bootstrap/Tab'
import Tabs from 'react-bootstrap/Tabs'
import { LoginForm } from './LoginForm'
import { OrdersPanel } from './OrdersPanel'
import { ProductsPanel } from './ProductsPanel'
import { useAdminToken } from './useAdminToken'
import './AdminPage.scss'

export default function AdminPage() {
  const { token, setToken, logout } = useAdminToken()

  return (
    <div className="admin">
      <Navbar bg="primary" variant="dark">
        <Container>
          <Navbar.Brand href="/">Jardín de Sarón · Panel</Navbar.Brand>
          {token && <Button variant="outline-light" size="sm" onClick={logout}>Salir</Button>}
        </Container>
      </Navbar>
      <Container className="py-4">
        {!token ? (
          <LoginForm onLogin={setToken} />
        ) : (
          <Tabs defaultActiveKey="orders" className="mb-3">
            <Tab eventKey="orders" title="Pedidos"><OrdersPanel token={token} /></Tab>
            <Tab eventKey="products" title="Productos y precios"><ProductsPanel token={token} /></Tab>
          </Tabs>
        )}
      </Container>
    </div>
  )
}
