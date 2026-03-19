from decimal import Decimal
from typing import Optional


class ProductCreate:
    def __init__(
        self,
        name: str,
        brand: str,
        price: str,
        image_url: Optional[str] = None,
        description: Optional[str] = None,
    ):
        self.name = name.strip()
        self.brand = brand.strip()
        self.price = Decimal(price.replace(",", ".").strip())
        self.image_url = image_url.strip() if image_url else None
        self.description = description.strip() if description else None


class ProductOut:
    def __init__(self, id: int, name: str, brand: str, price: Decimal, image_url: Optional[str], description: Optional[str], created_at):
        self.id = id
        self.name = name
        self.brand = brand
        self.price = float(price)
        self.image_url = image_url
        self.description = description
        self.created_at = created_at.isoformat() if hasattr(created_at, "isoformat") else str(created_at)

    @classmethod
    def from_orm(cls, row):
        return cls(
            id=row.id,
            name=row.name,
            brand=row.brand,
            price=row.price,
            image_url=row.image_url,
            description=row.description,
            created_at=row.created_at,
        )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "brand": self.brand,
            "price": self.price,
            "image_url": self.image_url,
            "description": self.description,
            "created_at": self.created_at,
        }
