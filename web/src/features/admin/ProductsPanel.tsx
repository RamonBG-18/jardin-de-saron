import { useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import Spinner from 'react-bootstrap/Spinner'
import Table from 'react-bootstrap/Table'
import { adminApi } from '../../api/admin'
import type { AdminProduct } from '../../types'

export function ProductsPanel({ token }: { token: string }) {
  const [products, setProducts] = useState<AdminProduct[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)

  useEffect(() => {
    adminApi.products(token).then(setProducts).catch((e: Error) => setError(e.message))
  }, [token])

  async function patch(p: AdminProduct, data: Parameters<typeof adminApi.updateProduct>[2]) {
    try {
      const updated = await adminApi.updateProduct(token, p.id, data)
      setProducts((list) => list?.map((x) => (x.id === p.id ? updated : x)) ?? null)
      setSaved(`Guardado: ${updated.name}`)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  if (!products) return error ? <Alert variant="danger">{error}</Alert> : <Spinner animation="border" />

  return (
    <>
      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {saved && <Alert variant="success" dismissible onClose={() => setSaved(null)}>{saved}</Alert>}
      <div className="table-responsive">
        <Table hover className="align-middle">
          <thead>
            <tr><th>Producto</th><th>Categoría</th><th className="admin-price-col">Precio</th><th>Favorito</th><th>Visible</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>
                  <InputGroup size="sm">
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number" min={1} step={1} defaultValue={p.price_cents / 100} aria-label={`Precio de ${p.name}`}
                      onBlur={(e) => {
                        const cents = Math.round(Number(e.target.value) * 100)
                        if (cents > 0 && cents !== p.price_cents) patch(p, { price_cents: cents })
                      }}
                    />
                  </InputGroup>
                </td>
                <td><Form.Check type="switch" aria-label="Favorito" checked={p.featured} onChange={(e) => patch(p, { featured: e.target.checked })} /></td>
                <td><Form.Check type="switch" aria-label="Visible en la tienda" checked={p.active} onChange={(e) => patch(p, { active: e.target.checked })} /></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  )
}
