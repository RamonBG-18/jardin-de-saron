"""Catálogo inicial de ejemplo.

Revision ID: 0002
Revises: 0001
"""
import sqlalchemy as sa
from alembic import op

from app.db.seed_data import PRODUCTS

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

products = sa.table(
    "products",
    sa.column("id", sa.String), sa.column("name", sa.String), sa.column("description", sa.Text),
    sa.column("category", sa.String), sa.column("occasions", sa.JSON), sa.column("price_cents", sa.Integer),
    sa.column("art", sa.JSON), sa.column("featured", sa.Boolean), sa.column("sort_order", sa.Integer),
)


def upgrade() -> None:
    op.bulk_insert(products, [{**p, "sort_order": i} for i, p in enumerate(PRODUCTS)])


def downgrade() -> None:
    op.execute(products.delete().where(products.c.id.in_([p["id"] for p in PRODUCTS])))
