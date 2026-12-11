from collections.abc import Iterable, Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product


class ProductRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, *, include_inactive: bool = False) -> Sequence[Product]:
        stmt = select(Product).order_by(Product.sort_order, Product.name)
        if not include_inactive:
            stmt = stmt.where(Product.active.is_(True))
        return self.db.scalars(stmt).all()

    def get(self, product_id: str) -> Product | None:
        return self.db.get(Product, product_id)

    def get_active_many(self, ids: Iterable[str]) -> dict[str, Product]:
        stmt = select(Product).where(Product.id.in_(set(ids)), Product.active.is_(True))
        return {p.id: p for p in self.db.scalars(stmt)}
