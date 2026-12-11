from functools import lru_cache

from app.core.config import get_settings
from app.services.payments.base import PaymentGateway
from app.services.payments.mock import MockGateway
from app.services.payments.paypal import PayPalGateway


@lru_cache
def get_payment_gateway() -> PaymentGateway:
    settings = get_settings()
    if settings.payment_mode == "mock":
        return MockGateway()
    return PayPalGateway(settings)
