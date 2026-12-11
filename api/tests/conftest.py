import os

os.environ.setdefault("DATABASE_URL", "sqlite+pysqlite:///:memory:")
os.environ["ADMIN_TOKEN"] = "token-de-prueba"
os.environ["PAYMENT_MODE"] = "mock"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.seed_data import PRODUCTS
from app.db.session import get_db
from app.main import create_app
from app.models import Product


@pytest.fixture
def client():
    engine = create_engine("sqlite+pysqlite:///:memory:", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    Session = sessionmaker(bind=engine, expire_on_commit=False)
    with Session() as s:
        s.add_all(Product(**p, sort_order=i) for i, p in enumerate(PRODUCTS))
        s.commit()

    def override():
        with Session() as s:
            yield s

    app = create_app()
    app.dependency_overrides[get_db] = override
    with TestClient(app) as c:
        yield c
