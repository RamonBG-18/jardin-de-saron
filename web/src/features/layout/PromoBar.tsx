import { formatMoney } from '../../lib/format'
import { useStore } from '../catalog/StoreContext'
import './PromoBar.scss'

export function PromoBar() {
  const { config } = useStore()
  const fee = config ? formatMoney(config.delivery_fee_cents) : '$50 MXN'
  return <div className="promo-bar">Entrega a domicilio en Ciudad Juárez por {fee} · Recoger en tienda sin costo</div>
}
