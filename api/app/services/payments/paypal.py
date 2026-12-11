"""Integración con PayPal Orders v2 (los botones de PayPal también aceptan tarjeta de débito y crédito)."""
import time

import httpx

from app.core.config import Settings
from app.models import Order
from app.services.payments.base import CaptureResult, PaymentError
from app.services.pricing import cents_to_str


class PayPalGateway:
    name = "paypal"

    def __init__(self, settings: Settings, client: httpx.Client | None = None) -> None:
        if not settings.paypal_client_id or not settings.paypal_client_secret.get_secret_value():
            raise RuntimeError("Faltan PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET")
        self._settings = settings
        self._http = client or httpx.Client(base_url=settings.paypal_base_url, timeout=20)
        self._token: str | None = None
        self._token_expires = 0.0

    def _access_token(self) -> str:
        if self._token and time.monotonic() < self._token_expires:
            return self._token
        r = self._http.post(
            "/v1/oauth2/token",
            data={"grant_type": "client_credentials"},
            auth=(self._settings.paypal_client_id, self._settings.paypal_client_secret.get_secret_value()),
        )
        if r.status_code != 200:
            raise PaymentError("No se pudo autenticar con PayPal")
        body = r.json()
        self._token = body["access_token"]
        self._token_expires = time.monotonic() + int(body.get("expires_in", 300)) - 60
        return self._token

    def _headers(self, request_id: str | None = None) -> dict[str, str]:
        h = {"Authorization": f"Bearer {self._access_token()}", "Content-Type": "application/json"}
        if request_id:
            h["PayPal-Request-Id"] = request_id  # idempotencia
        return h

    def create_order(self, order: Order) -> str:
        cur = order.currency
        payload = {
            "intent": "CAPTURE",
            "purchase_units": [
                {
                    "reference_id": order.folio,
                    "custom_id": order.folio,
                    "description": f"Pedido {order.folio} - Jardín de Sarón",
                    "amount": {
                        "currency_code": cur,
                        "value": cents_to_str(order.total_cents),
                        "breakdown": {
                            "item_total": {"currency_code": cur, "value": cents_to_str(order.subtotal_cents)},
                            "shipping": {"currency_code": cur, "value": cents_to_str(order.delivery_fee_cents)},
                        },
                    },
                    "items": [
                        {
                            "name": i.product_name[:127],
                            "quantity": str(i.quantity),
                            "unit_amount": {"currency_code": cur, "value": cents_to_str(i.unit_price_cents)},
                            "category": "PHYSICAL_GOODS",
                        }
                        for i in order.items
                    ],
                }
            ],
            "payment_source": {
                "paypal": {
                    "experience_context": {
                        "brand_name": "Jardín de Sarón",
                        "locale": "es-MX",
                        "shipping_preference": "NO_SHIPPING",
                        "user_action": "PAY_NOW",
                    }
                }
            },
        }
        r = self._http.post("/v2/checkout/orders", json=payload, headers=self._headers(f"create-{order.folio}"))
        if r.status_code not in (200, 201):
            raise PaymentError("PayPal rechazó la creación del cobro")
        return r.json()["id"]

    def capture(self, provider_order_id: str) -> CaptureResult:
        r = self._http.post(
            f"/v2/checkout/orders/{provider_order_id}/capture",
            headers=self._headers(f"capture-{provider_order_id}"),
        )
        if r.status_code not in (200, 201):
            raise PaymentError("El pago no fue aprobado")
        body = r.json()
        if body.get("status") != "COMPLETED":
            raise PaymentError("El pago no se completó")
        cap = body["purchase_units"][0]["payments"]["captures"][0]
        if cap.get("status") != "COMPLETED":
            raise PaymentError("El pago quedó pendiente de revisión en PayPal")
        value = cap["amount"]["value"]
        whole, _, frac = value.partition(".")
        return CaptureResult(
            capture_id=cap["id"],
            amount_cents=int(whole) * 100 + int((frac + "00")[:2]),
            currency=cap["amount"]["currency_code"],
        )
