"""Rutas públicas: configuración, catálogo y pedidos."""
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.db.session import get_db
from app.repositories.products import ProductRepository
from app.routers.deps import get_order_service
from app.schemas.config import PublicConfig
from app.schemas.order import DELIVERY_SLOTS, OrderCreate, OrderCreated, OrderOut, PaymentInfo
from app.schemas.product import ProductOut
from app.services.orders import OrderService

router = APIRouter()


@router.get("/config", response_model=PublicConfig)
def public_config(settings: Settings = Depends(get_settings)) -> PublicConfig:
    return PublicConfig(
        payment_mode=settings.payment_mode,
        paypal_client_id=settings.paypal_client_id,
        currency=settings.currency,
        delivery_fee_cents=settings.delivery_fee_cents,
        delivery_slots=list(DELIVERY_SLOTS),
    )


@router.get("/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)):
    return ProductRepository(db).list()


@router.post("/orders", response_model=OrderCreated, status_code=status.HTTP_201_CREATED)
def create_order(data: OrderCreate, service: OrderService = Depends(get_order_service)) -> OrderCreated:
    order = service.create(data)
    return OrderCreated(
        order=OrderOut.model_validate(order),
        payment=PaymentInfo(provider=order.payment_provider, provider_order_id=order.payment_order_id or ""),
    )


@router.post("/orders/{folio}/capture", response_model=OrderOut)
def capture_order(folio: str, service: OrderService = Depends(get_order_service)):
    return service.capture(folio)
