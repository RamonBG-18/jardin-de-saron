"""Rutas del panel de la florería (requieren ADMIN_TOKEN)."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.db.session import get_db
from app.models import OrderStatus
from app.repositories.orders import OrderRepository
from app.repositories.products import ProductRepository
from app.routers.deps import get_order_service
from app.schemas.order import OrderAdminOut, OrderStatusUpdate
from app.schemas.product import ProductAdminOut, ProductUpdate
from app.services.orders import OrderService

router = APIRouter(prefix="/admin", dependencies=[Depends(require_admin)])


@router.get("/orders", response_model=list[OrderAdminOut])
def list_orders(status: OrderStatus | None = None, db: Session = Depends(get_db)):
    return OrderRepository(db).list(status=status)


@router.patch("/orders/{folio}", response_model=OrderAdminOut)
def update_order(folio: str, data: OrderStatusUpdate, service: OrderService = Depends(get_order_service)):
    return service.change_status(folio, data.status)


@router.get("/products", response_model=list[ProductAdminOut])
def list_products(db: Session = Depends(get_db)):
    return ProductRepository(db).list(include_inactive=True)


@router.patch("/products/{product_id}", response_model=ProductAdminOut)
def update_product(product_id: str, data: ProductUpdate, db: Session = Depends(get_db)):
    product = ProductRepository(db).get(product_id)
    if product is None:
        raise HTTPException(404, "Producto no encontrado")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(product, field, value)
    db.commit()
    return product
