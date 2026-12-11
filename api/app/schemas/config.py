from pydantic import BaseModel


class PublicConfig(BaseModel):
    payment_mode: str
    paypal_client_id: str
    currency: str
    delivery_fee_cents: int
    delivery_slots: list[str]
