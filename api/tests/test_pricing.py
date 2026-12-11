from app.models import DeliveryType
from app.services.pricing import Line, cents_to_str, compute_totals

LINES = [Line("a", "A", 65000, 2), Line("b", "B", 52000, 1)]


def test_delivery_adds_fee():
    t = compute_totals(LINES, DeliveryType.delivery, 5000)
    assert (t.subtotal_cents, t.delivery_fee_cents, t.total_cents) == (182000, 5000, 187000)


def test_pickup_is_free():
    assert compute_totals(LINES, DeliveryType.pickup, 5000).total_cents == 182000


def test_cents_to_str():
    assert cents_to_str(187000) == "1870.00"
    assert cents_to_str(5) == "0.05"
