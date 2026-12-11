import Container from 'react-bootstrap/Container'
import './Occasions.scss'

interface Props {
  occasions: string[]
  active: string | null
  onToggle: (o: string) => void
}

const TINTS: Record<string, string> = {
  Amor: '#c2184b',
  Cumpleaños: '#f2b632',
  Aniversario: '#f46a92',
  Agradecimiento: '#d9a6e8',
  Recuperación: '#7cc58a',
  Condolencias: '#c9c1c4',
}

export function Occasions({ occasions, active, onToggle }: Props) {
  return (
    <section className="occasions" aria-labelledby="occasions-title">
      <Container>
        <h2 id="occasions-title" className="section-title">¿Qué celebras?</h2>
        <div className="occasions__grid">
          {occasions.map((o) => (
            <button key={o} type="button" className="occasions__item" aria-pressed={active === o} onClick={() => onToggle(o)}>
              <span className="occasions__dot" style={{ ['--tint' as string]: TINTS[o] ?? '#e0336a' }} aria-hidden="true" />
              {o}
            </button>
          ))}
        </div>
      </Container>
    </section>
  )
}
