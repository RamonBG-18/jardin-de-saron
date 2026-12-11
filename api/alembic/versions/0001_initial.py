"""Tablas iniciales: productos, pedidos y partidas.

Revision ID: 0001
Revises:
"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "products",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("description", sa.Text, nullable=False, server_default=""),
        sa.Column("category", sa.String(40), nullable=False, index=True),
        sa.Column("occasions", sa.JSON, nullable=False),
        sa.Column("price_cents", sa.Integer, nullable=False),
        sa.Column("image_url", sa.String(500)),
        sa.Column("art", sa.JSON, nullable=False),
        sa.Column("featured", sa.Boolean, nullable=False, server_default=sa.false()),
        sa.Column("active", sa.Boolean, nullable=False, server_default=sa.true(), index=True),
        sa.Column("sort_order", sa.Integer, nullable=False, server_default="0"),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("price_cents > 0", name="ck_products_price_positive"),
    )
    op.create_table(
        "orders",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("folio", sa.String(16), nullable=False, unique=True, index=True),
        sa.Column("status", sa.String(32), nullable=False, index=True),
        sa.Column("customer_name", sa.String(120), nullable=False),
        sa.Column("customer_phone", sa.String(20), nullable=False),
        sa.Column("customer_email", sa.String(254), nullable=False),
        sa.Column("delivery_type", sa.String(32), nullable=False),
        sa.Column("delivery_date", sa.Date, nullable=False, index=True),
        sa.Column("delivery_slot", sa.String(40), nullable=False),
        sa.Column("recipient_name", sa.String(120)),
        sa.Column("street", sa.String(200)),
        sa.Column("neighborhood", sa.String(120)),
        sa.Column("postal_code", sa.String(5)),
        sa.Column("address_references", sa.String(300)),
        sa.Column("card_message", sa.Text),
        sa.Column("subtotal_cents", sa.Integer, nullable=False),
        sa.Column("delivery_fee_cents", sa.Integer, nullable=False),
        sa.Column("total_cents", sa.Integer, nullable=False),
        sa.Column("currency", sa.String(3), nullable=False),
        sa.Column("payment_provider", sa.String(20), nullable=False),
        sa.Column("payment_order_id", sa.String(64), index=True),
        sa.Column("payment_capture_id", sa.String(64)),
        sa.Column("paid_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_table(
        "order_items",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("order_id", sa.Integer, sa.ForeignKey("orders.id", ondelete="CASCADE"), nullable=False, index=True),
        sa.Column("product_id", sa.String(64), sa.ForeignKey("products.id"), nullable=False),
        sa.Column("product_name", sa.String(120), nullable=False),
        sa.Column("unit_price_cents", sa.Integer, nullable=False),
        sa.Column("quantity", sa.Integer, nullable=False),
        sa.CheckConstraint("quantity > 0", name="ck_order_items_quantity_positive"),
    )


def downgrade() -> None:
    op.drop_table("order_items")
    op.drop_table("orders")
    op.drop_table("products")
