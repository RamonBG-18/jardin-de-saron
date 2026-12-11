import type { Product } from '../../types'

/** Ilustración vectorial del producto, usada mientras no haya foto real. */

function Bloom({ color, x, y, r }: { color: string; x: number; y: number; r: number }) {
  if (color === 'sun')
    return (
      <g>
        <circle cx={x} cy={y} r={r} fill="#f2b632" />
        <circle cx={x} cy={y} r={r * 0.45} fill="#6b3a12" />
      </g>
    )
  if (color === 'succ')
    return (
      <g fill="#5fa86c">
        <ellipse cx={x} cy={y} rx={r * 0.5} ry={r} />
        <ellipse cx={x - r * 0.7} cy={y + r * 0.3} rx={r * 0.4} ry={r * 0.8} transform={`rotate(-35 ${x - r * 0.7} ${y + r * 0.3})`} fill="#3d8a4b" />
        <ellipse cx={x + r * 0.7} cy={y + r * 0.3} rx={r * 0.4} ry={r * 0.8} transform={`rotate(35 ${x + r * 0.7} ${y + r * 0.3})`} fill="#7cc58a" />
      </g>
    )
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={color} stroke="rgba(0,0,0,.08)" />
      <circle cx={x + r * 0.15} cy={y - r * 0.15} r={r * 0.55} fill="rgba(255,255,255,.25)" />
      <circle cx={x + r * 0.1} cy={y - r * 0.1} r={r * 0.2} fill="rgba(0,0,0,.15)" />
    </g>
  )
}

function Base({ style }: { style: string }) {
  switch (style) {
    case 'box':
      return (
        <g>
          <rect x="52" y="110" width="96" height="44" rx="6" fill="#8c1c3f" />
          <rect x="52" y="110" width="96" height="10" fill="#6b1230" />
        </g>
      )
    case 'pot':
      return (
        <g>
          <path d="M64 112 h72 l-10 44 h-52z" fill="#b5653a" />
          <rect x="60" y="106" width="80" height="10" rx="3" fill="#c97a4c" />
        </g>
      )
    default:
      return (
        <g>
          <path d="M58 96 L100 158 L142 96 L120 108 L100 90 L80 108z" fill="#f6dfe7" />
          <path d="M100 90 L120 108 L142 96 L100 158z" fill="#e7bccb" />
          <path d="M84 128 q16 -8 32 0 l-4 8 q-12 -5 -24 0z" fill="#8c1c3f" />
        </g>
      )
  }
}

export function ProductArt({ product, className }: { product: Product; className?: string }) {
  if (product.image_url) return <img src={product.image_url} alt={product.name} className={className} loading="lazy" />

  const colors = product.art.colors?.length ? product.art.colors : ['#e0336a']
  const style = product.art.style ?? 'bouquet'
  const n = Math.min(colors.length, 3)
  const xs = n === 1 ? [100] : n === 2 ? [78, 122] : [64, 100, 136]
  const ys = n === 3 ? [70, 56, 70] : [64, 64]

  if (style === 'wreath') {
    return (
      <svg viewBox="0 0 200 170" className={className} role="img" aria-label={product.name}>
        <circle cx="100" cy="85" r="48" fill="none" stroke="#3d8a4b" strokeWidth="14" />
        {Array.from({ length: 8 }, (_, i) => (
          <Bloom key={i} color={colors[i % colors.length]} x={100 + 48 * Math.cos((i * Math.PI) / 4)} y={85 + 48 * Math.sin((i * Math.PI) / 4)} r={12} />
        ))}
        <path d="M90 128 l-8 30 M110 128 l8 30" stroke="#8c1c3f" strokeWidth="6" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 200 170" className={className} role="img" aria-label={product.name}>
      <ellipse cx="100" cy="162" rx="56" ry="6" fill="rgba(0,0,0,.08)" />
      {xs.map((x, i) => (
        <path key={`s${i}`} d={`M100 120 L${x} ${ys[i]}`} stroke="#2f6b3a" strokeWidth="4" />
      ))}
      {xs.map((x, i) => (
        <Bloom key={`b${i}`} color={colors[i]} x={x} y={ys[i]} r={n === 1 ? 30 : 22} />
      ))}
      <Base style={style} />
    </svg>
  )
}
