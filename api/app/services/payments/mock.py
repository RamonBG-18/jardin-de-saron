"""Pasarela simulada para demos y pruebas: aprueba todo sin cobrar.

No guarda estado en memoria (la API corre con varios procesos): el monto viaja en el id.
"""
import uuid

from app.models import Order
from app.services.payments.base import CaptureResult, PaymentError


class MockGateway:
    name = "mock"

    def create_order(self, order: Order) -> str:
        return f"MOCK-{order.total_cents}-{order.currency}-{uuid.uuid4().hex[:8].upper()}"

    def capture(self, provider_order_id: str) -> CaptureResult:
        try:
            _, amount, currency, _ = provider_order_id.split("-")
            return CaptureResult(capture_id=f"CAP-{provider_order_id}", amount_cents=int(amount), currency=currency)
        except ValueError as e:
            raise PaymentError("Cobro simulado no válido") from e
