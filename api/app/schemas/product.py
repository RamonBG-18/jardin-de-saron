from pydantic import BaseModel, ConfigDict, Field


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str
    category: str
    occasions: list[str]
    price_cents: int
    image_url: str | None
    art: dict
    featured: bool


class ProductAdminOut(ProductOut):
    active: bool
    sort_order: int


class ProductUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    price_cents: int | None = Field(default=None, gt=0, le=10_000_000)
    image_url: str | None = Field(default=None, max_length=500)
    featured: bool | None = None
    active: bool | None = None
