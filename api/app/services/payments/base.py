from dataclasses import dataclass
from typing import Protocol

from app.models import Order


class PaymentError(Exception):
    """El cobro no se pudo crear o confirmar."""


@dataclass(frozen=True)
class CaptureResult:
    capture_id: str
    amount_cents: int
    currency: str


class PaymentGateway(Protocol):
    name: str

    def create_order(self, order: Order) -> str:
        """Crea el cobro en la pasarela y devuelve su id."""
        ...

    def capture(self, provider_order_id: str) -> CaptureResult:
        """Confirma el cobro aprobado por el cliente."""
        ...
