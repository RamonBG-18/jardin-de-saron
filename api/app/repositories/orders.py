from collections.abc import Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Order, OrderStatus


class OrderRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def add(self, order: Order) -> Order:
        self.db.add(order)
        self.db.flush()
        return order

    def get_by_folio(self, folio: str) -> Order | None:
        return self.db.scalar(select(Order).where(Order.folio == folio))

    def folio_exists(self, folio: str) -> bool:
        return self.db.scalar(select(Order.id).where(Order.folio == folio)) is not None

    def list(self, *, status: OrderStatus | None = None, limit: int = 200) -> Sequence[Order]:
        stmt = select(Order).order_by(Order.created_at.desc()).limit(limit)
        if status is not None:
            stmt = stmt.where(Order.status == status)
        else:
            stmt = stmt.where(Order.status != OrderStatus.pending_payment)
        return self.db.scalars(stmt).all()
