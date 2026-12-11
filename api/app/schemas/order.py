from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.models.order import DeliveryType, OrderStatus

DELIVERY_SLOTS = ("Mañana (9 a 13 h)", "Tarde (13 a 17 h)", "Noche (17 a 20 h)")


class CartLine(BaseModel):
    product_id: str = Field(min_length=1, max_length=64)
    quantity: int = Field(ge=1, le=50)


class Customer(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    phone: str = Field(min_length=10, max_length=20)
    email: EmailStr

    @field_validator("phone")
    @classmethod
    def ten_digits(cls, v: str) -> str:
        digits = "".join(c for c in v if c.isdigit())
        if len(digits) < 10:
            raise ValueError("El teléfono debe tener 10 dígitos")
        return digits


class Address(BaseModel):
    recipient_name: str = Field(min_length=2, max_length=120)
    street: str = Field(min_length=3, max_length=200)
    neighborhood: str = Field(min_length=2, max_length=120)
    postal_code: str = Field(pattern=r"^\d{5}$")
    references: str | None = Field(default=None, max_length=300)


class OrderCreate(BaseModel):
    items: list[CartLine] = Field(min_length=1, max_length=30)
    customer: Customer
    delivery_type: DeliveryType
    delivery_date: date
    delivery_slot: str
    address: Address | None = None
    card_message: str | None = Field(default=None, max_length=200)

    @field_validator("delivery_slot")
    @classmethod
    def known_slot(cls, v: str) -> str:
        if v not in DELIVERY_SLOTS:
            raise ValueError("Horario no válido")
        return v

    @model_validator(mode="after")
    def address_when_delivery(self) -> "OrderCreate":
        if self.delivery_type == DeliveryType.delivery and self.address is None:
            raise ValueError("La entrega a domicilio necesita dirección")
        return self


class OrderItemOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    product_id: str
    product_name: str
    unit_price_cents: int
    quantity: int


class OrderOut(BaseModel):
    """Lo que ve el cliente de su pedido."""

    model_config = ConfigDict(from_attributes=True)

    folio: str
    status: OrderStatus
    customer_name: str
    customer_email: str
    delivery_type: DeliveryType
    delivery_date: date
    delivery_slot: str
    subtotal_cents: int
    delivery_fee_cents: int
    total_cents: int
    currency: str
    items: list[OrderItemOut]


class OrderAdminOut(OrderOut):
    customer_phone: str
    recipient_name: str | None
    street: str | None
    neighborhood: str | None
    postal_code: str | None
    address_references: str | None
    card_message: str | None
    payment_provider: str
    payment_order_id: str | None
    payment_capture_id: str | None
    paid_at: datetime | None
    created_at: datetime


class PaymentInfo(BaseModel):
    provider: str
    provider_order_id: str


class OrderCreated(BaseModel):
    order: OrderOut
    payment: PaymentInfo


class OrderStatusUpdate(BaseModel):
    status: OrderStatus
