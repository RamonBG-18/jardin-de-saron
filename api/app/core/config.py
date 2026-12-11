"""Configuración de la aplicación, leída de variables de entorno (.env)."""
from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Jardín de Sarón API"
    environment: Literal["development", "production", "test"] = "development"

    database_url: str = "postgresql+psycopg://jardin:jardin@localhost:5432/jardin"

    # Pagos: "mock" simula cobros (demo), "sandbox" usa PayPal de pruebas, "live" cobra de verdad.
    payment_mode: Literal["mock", "sandbox", "live"] = "mock"
    paypal_client_id: str = ""
    paypal_client_secret: SecretStr = SecretStr("")

    currency: str = "MXN"
    delivery_fee_cents: int = Field(default=5000, ge=0)  # $50.00 MXN

    admin_token: SecretStr = SecretStr("")

    @property
    def paypal_base_url(self) -> str:
        return "https://api-m.paypal.com" if self.payment_mode == "live" else "https://api-m.sandbox.paypal.com"


@lru_cache
def get_settings() -> Settings:
    return Settings()
