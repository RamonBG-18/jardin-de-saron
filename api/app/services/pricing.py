"""Cálculo de totales. Los precios siempre se toman del servidor, nunca del navegador."""
from dataclasses import dataclass

from app.models import DeliveryType


@dataclass(frozen=True)
class Line:
    product_id: str
    name: str
    unit_price_cents: int
    quantity: int

    @property
    def total_cents(self) -> int:
        return self.unit_price_cents * self.quantity


@dataclass(frozen=True)
class Totals:
    subtotal_cents: int
    delivery_fee_cents: int

    @property
    def total_cents(self) -> int:
        return self.subtotal_cents + self.delivery_fee_cents


def compute_totals(lines: list[Line], delivery_type: DeliveryType, delivery_fee_cents: int) -> Totals:
    subtotal = sum(line.total_cents for line in lines)
    fee = delivery_fee_cents if delivery_type == DeliveryType.delivery else 0
    return Totals(subtotal_cents=subtotal, delivery_fee_cents=fee)


def cents_to_str(cents: int) -> str:
    """1234 -> '12.34' (formato que piden las pasarelas de pago)."""
    return f"{cents // 100}.{cents % 100:02d}"
