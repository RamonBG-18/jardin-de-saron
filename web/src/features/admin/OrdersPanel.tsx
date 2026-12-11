import { useCallback, useEffect, useState } from 'react'
import Alert from 'react-bootstrap/Alert'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import Spinner from 'react-bootstrap/Spinner'
import { adminApi } from '../../api/admin'
import { formatDate, formatMoney } from '../../lib/format'
import { nextStatuses, STATUS_LABEL, STATUS_VARIANT } from '../../lib/orderStatus'
import type { AdminOrder, OrderStatus } from '../../types'

const FILTERS: (OrderStatus | '')[] = ['', 'paid', 'preparing', 'ready_for_pickup', 'out_for_delivery', 'delivered', 'cancelled']

export function OrdersPanel({ token }: { token: string }) {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null)
  const [filter, setFilter] = useState<OrderStatus | ''>('')
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(() => {
    adminApi.orders(token, filter || undefined).then(setOrders).catch((e: Error) => setError(e.message))
  }, [token, filter])

  useEffect(() => {
    refresh()
    const id = window.setInterval(refresh, 60_000) // revisa pedidos nuevos cada minuto
    return () => window.clearInterval(id)
  }, [refresh])

  async function move(o: AdminOrder, status: OrderStatus) {
    try {
      const updated = await adminApi.setStatus(token, o.folio, status)
      setOrders((list) => list?.map((x) => (x.folio === o.folio ? updated : x)) ?? null)
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <Form.Select aria-label="Filtrar por estado" className="w-auto" value={filter} onChange={(e) => setFilter(e.target.value as OrderStatus | '')}>
          {FILTERS.map((f) => <option key={f} value={f}>{f ? STATUS_LABEL[f] : 'Todos los pagados'}</option>)}
        </Form.Select>
        <Button variant="outline-primary" onClick={refresh}>Actualizar</Button>
      </div>
      {error && <Alert variant="danger" dismissible onClose={() => setError(null)}>{error}</Alert>}
      {!orders && <Spinner animation="border" />}
      {orders?.length === 0 && <p className="text-body-secondary">Todavía no hay pedidos en este estado.</p>}
      <div className="d-grid gap-3">
        {orders?.map((o) => (
          <Card key={o.folio}>
            <Card.Body>
              <div className="d-flex flex-wrap justify-content-between gap-2">
                <div>
                  <span className="fw-bold fs-5 me-2">{o.folio}</span>
                  <Badge bg={STATUS_VARIANT[o.status]}>{STATUS_LABEL[o.status]}</Badge>
                </div>
                <span className="fw-bold">{formatMoney(o.total_cents)}</span>
              </div>
              <p className="mb-1 mt-2">
                <strong>{o.delivery_type === 'delivery' ? 'Entrega' : 'Recoge'}:</strong> {formatDate(o.delivery_date)}, {o.delivery_slot}
              </p>
              {o.delivery_type === 'delivery' && (
                <p className="mb-1">
                  <strong>Dirección:</strong> {o.street}, {o.neighborhood}, CP {o.postal_code}
                  {o.address_references ? ` (${o.address_references})` : ''} · recibe {o.recipient_name}
                </p>
              )}
              <p className="mb-1"><strong>Cliente:</strong> {o.customer_name} · {o.customer_phone} · {o.customer_email}</p>
              <ul className="mb-1">
                {o.items.map((i) => <li key={i.product_id}>{i.quantity} × {i.product_name}</li>)}
              </ul>
              {o.card_message && <p className="mb-1"><strong>Tarjeta:</strong> “{o.card_message}”</p>}
              <div className="d-flex flex-wrap gap-2 mt-2">
                {nextStatuses(o.status, o.delivery_type).map((s) => (
                  <Button key={s} size="sm" variant={s === 'cancelled' ? 'outline-danger' : 'primary'} onClick={() => move(o, s)}>
                    {s === 'cancelled' ? 'Cancelar' : `Marcar: ${STATUS_LABEL[s]}`}
                  </Button>
                ))}
              </div>
            </Card.Body>
          </Card>
        ))}
      </div>
    </>
  )
}
