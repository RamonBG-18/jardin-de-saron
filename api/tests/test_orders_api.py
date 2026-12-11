from app.services.orders import today_in_shop

ADMIN = {"Authorization": "Bearer token-de-prueba"}


def order_payload(**over):
    p = {
        "items": [{"product_id": "ramo-12-rosas", "quantity": 2}, {"product_id": "ramo-girasoles", "quantity": 1}],
        "customer": {"name": "Ana López", "phone": "656 555 0123", "email": "ana@example.com"},
        "delivery_type": "delivery",
        "delivery_date": today_in_shop().isoformat(),
        "delivery_slot": "Tarde (13 a 17 h)",
        "address": {"recipient_name": "Luis", "street": "Av. Juárez 123", "neighborhood": "Centro", "postal_code": "32000"},
        "card_message": "Feliz cumpleaños",
    }
    p.update(over)
    return p


def test_products_listed(client):
    r = client.get("/products")
    assert r.status_code == 200
    assert len(r.json()) == 13


def test_config(client):
    assert client.get("/config").json()["delivery_fee_cents"] == 5000


def test_server_computes_totals_and_fee(client):
    r = client.post("/orders", json=order_payload())
    assert r.status_code == 201, r.text
    o = r.json()["order"]
    assert o["subtotal_cents"] == 2 * 65000 + 52000
    assert o["delivery_fee_cents"] == 5000
    assert o["total_cents"] == 187000
    assert o["status"] == "pending_payment"
    assert r.json()["payment"]["provider"] == "mock"


def test_pickup_has_no_fee_and_no_address(client):
    r = client.post("/orders", json=order_payload(delivery_type="pickup", address=None))
    assert r.status_code == 201
    assert r.json()["order"]["delivery_fee_cents"] == 0


def test_delivery_requires_address(client):
    assert client.post("/orders", json=order_payload(address=None)).status_code == 422


def test_unknown_product_rejected(client):
    r = client.post("/orders", json=order_payload(items=[{"product_id": "no-existe", "quantity": 1}]))
    assert r.status_code == 409


def test_past_date_rejected(client):
    assert client.post("/orders", json=order_payload(delivery_date="2020-01-01")).status_code == 400


def test_capture_marks_paid_and_shows_in_admin(client):
    folio = client.post("/orders", json=order_payload()).json()["order"]["folio"]
    assert client.get("/admin/orders", headers=ADMIN).json() == []  # los no pagados no se listan
    r = client.post(f"/orders/{folio}/capture")
    assert r.status_code == 200 and r.json()["status"] == "paid"
    assert client.post(f"/orders/{folio}/capture").json()["status"] == "paid"  # idempotente
    orders = client.get("/admin/orders", headers=ADMIN).json()
    assert [o["folio"] for o in orders] == [folio]
    assert orders[0]["street"] == "Av. Juárez 123"


def test_admin_requires_token(client):
    assert client.get("/admin/orders").status_code == 401
    assert client.get("/admin/orders", headers={"Authorization": "Bearer mal"}).status_code == 401


def test_status_transitions(client):
    folio = client.post("/orders", json=order_payload()).json()["order"]["folio"]
    client.post(f"/orders/{folio}/capture")
    assert client.patch(f"/admin/orders/{folio}", json={"status": "delivered"}, headers=ADMIN).status_code == 409
    assert client.patch(f"/admin/orders/{folio}", json={"status": "preparing"}, headers=ADMIN).json()["status"] == "preparing"


def test_admin_updates_price(client):
    r = client.patch("/admin/products/ramo-12-rosas", json={"price_cents": 70000}, headers=ADMIN)
    assert r.status_code == 200 and r.json()["price_cents"] == 70000
    o = client.post("/orders", json=order_payload(items=[{"product_id": "ramo-12-rosas", "quantity": 1}])).json()["order"]
    assert o["subtotal_cents"] == 70000
