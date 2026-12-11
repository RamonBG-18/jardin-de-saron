import { useState, type FormEvent } from 'react'
import Alert from 'react-bootstrap/Alert'
import Button from 'react-bootstrap/Button'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import { adminApi } from '../../api/admin'

export function LoginForm({ onLogin }: { onLogin: (token: string) => void }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await adminApi.orders(value)
      onLogin(value)
    } catch {
      setError('Clave incorrecta.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="mx-auto admin-login">
      <Card.Body>
        <h1 className="h3">Panel de la florería</h1>
        <Form onSubmit={submit}>
          <Form.Group controlId="admin-token" className="mb-3">
            <Form.Label>Clave de administración</Form.Label>
            <Form.Control type="password" autoComplete="current-password" value={value} onChange={(e) => setValue(e.target.value)} />
          </Form.Group>
          {error && <Alert variant="danger" className="py-2">{error}</Alert>}
          <Button type="submit" className="w-100" disabled={busy || !value}>Entrar</Button>
        </Form>
      </Card.Body>
    </Card>
  )
}
