"""Reglas de negocio de los pedidos: crear, cobrar y cambiar de estado."""
import secrets
from datetime import date, datetime, timezone
from zoneinfo import ZoneInfo

from sqlalchemy.orm import Session

from app.core.config import Settings
from app.models import DeliveryType, Order, OrderItem, OrderStatus
from app.repositories.orders import OrderRepository
from app.repositories.products import ProductRepository
from app.schemas.order import OrderCreate
from app.services.payments import PaymentError, PaymentGateway
from app.services.pricing import Line, compute_totals

SHOP_TZ = ZoneInfo("America/Ciudad_Juarez")
_FOLIO_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # sin 0/O ni 1/I para dictarlo por teléfono

# Transiciones permitidas desde el panel de administración.
ALLOWED_TRANSITIONS: dict[OrderStatus, set[OrderStatus]] = {
    OrderStatus.pending_payment: {OrderStatus.cancelled},
    OrderStatus.paid: {OrderStatus.preparing, OrderStatus.cancelled},
    OrderStatus.preparing: {OrderStatus.ready_for_pickup, OrderStatus.out_for_delivery, OrderStatus.cancelled},
    OrderStatus.ready_for_pickup: {OrderStatus.delivered},
    OrderStatus.out_for_delivery: {OrderStatus.delivered},
    OrderStatus.delivered: set(),
    OrderStatus.cancelled: set(),
}


class OrderError(Exception):
    def __init__(self, message: str, status_code: int = 400) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def today_in_shop() -> date:
    return datetime.now(SHOP_TZ).date()


class OrderService:
    def __init__(self, db: Session, settings: Settings, gateway: PaymentGateway) -> None:
        self.db = db
        self.settings = settings
        self.gateway = gateway
        self.orders = OrderRepository(db)
        self.products = ProductRepository(db)

    def _new_folio(self) -> str:
        while True:
            folio = "JS-" + "".join(secrets.choice(_FOLIO_ALPHABET) for _ in range(6))
            if not self.orders.folio_exists(folio):
                return folio

    def create(self, data: OrderCreate) -> Order:
        if data.delivery_date < today_in_shop():
            raise OrderError("La fecha de entrega ya pasó")

        quantities: dict[str, int] = {}
        for line in data.items:
            quantities[line.product_id] = quantities.get(line.product_id, 0) + line.quantity
        products = self.products.get_active_many(quantities)
        missing = set(quantities) - set(products)
        if missing:
            raise OrderError("Algunos productos ya no están disponibles", 409)

        lines = [Line(pid, products[pid].name, products[pid].price_cents, qty) for pid, qty in quantities.items()]
        totals = compute_totals(lines, data.delivery_type, self.settings.delivery_fee_cents)
        is_delivery = data.delivery_type == DeliveryType.delivery
        addr = data.address if is_delivery else None

        order = Order(
            folio=self._new_folio(),
            status=OrderStatus.pending_payment,
            customer_name=data.customer.name.strip(),
            customer_phone=data.customer.phone,
            customer_email=str(data.customer.email),
            delivery_type=data.delivery_type,
            delivery_date=data.delivery_date,
            delivery_slot=data.delivery_slot,
            recipient_name=addr.recipient_name.strip() if addr else None,
            street=addr.street.strip() if addr else None,
            neighborhood=addr.neighborhood.strip() if addr else None,
            postal_code=addr.postal_code if addr else None,
            address_references=(addr.references or None) if addr else None,
            card_message=(data.card_message or "").strip() or None,
            subtotal_cents=totals.subtotal_cents,
            delivery_fee_cents=totals.delivery_fee_cents,
            total_cents=totals.total_cents,
            currency=self.settings.currency,
            payment_provider=self.gateway.name,
            items=[
                OrderItem(
                    product_id=l.product_id,
                    product_name=l.name,
                    unit_price_cents=l.unit_price_cents,
                    quantity=l.quantity,
                )
                for l in lines
            ],
        )
        self.orders.add(order)
        try:
            order.payment_order_id = self.gateway.create_order(order)
        except PaymentError as e:
            self.db.rollback()
            raise OrderError(str(e), 502) from e
        self.db.commit()
        return order

    def capture(self, folio: str) -> Order:
        order = self.orders.get_by_folio(folio)
        if order is None:
            raise OrderError("Pedido no encontrado", 404)
        if order.status != OrderStatus.pending_payment:
            return order  # ya cobrado: la operación es idempotente
        if not order.payment_order_id:
            raise OrderError("El pedido no tiene un cobro asociado", 409)
        try:
            result = self.gateway.capture(order.payment_order_id)
        except PaymentError as e:
            raise OrderError(str(e), 402) from e
        if result.amount_cents != order.total_cents or result.currency != order.currency:
            raise OrderError("El monto cobrado no coincide con el pedido; contáctanos", 409)
        order.status = OrderStatus.paid
        order.payment_capture_id = result.capture_id
        order.paid_at = datetime.now(timezone.utc)
        self.db.commit()
        return order

    def change_status(self, folio: str, new_status: OrderStatus) -> Order:
        order = self.orders.get_by_folio(folio)
        if order is None:
            raise OrderError("Pedido no encontrado", 404)
        if new_status not in ALLOWED_TRANSITIONS[order.status]:
            raise OrderError(f"No se puede pasar de {order.status.value} a {new_status.value}", 409)
        order.status = new_status
        self.db.commit()
        return order
