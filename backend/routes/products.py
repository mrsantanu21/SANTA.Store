from fastapi import APIRouter
from typing import List
from pydantic import BaseModel

router = APIRouter()


class Product(BaseModel):
    id: str
    name: str
    category: str
    price: float
    image_url: str
    badge: str = ""
    sold_out: bool = False
    description: str = ""


PRODUCTS: List[Product] = [
    Product(
        id="aero-strides",
        name="Aero Strides",
        category="Footwear",
        price=185.00,
        image_url="https://images.unsplash.com/photo-1606220838315-056192d5e927?q=80&w=800&auto=format&fit=crop",
        badge="3D View",
        description="Engineered for those who move between worlds — ultralight sole, breathable upper.",
    ),
    Product(
        id="chronos-mk2",
        name="Chronos Mk II",
        category="Wearables",
        price=320.00,
        image_url="https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop",
        description="Precision Swiss movement housed in a case of aerospace-grade titanium.",
    ),
    Product(
        id="sonic-pods-pro",
        name="Sonic Pods Pro",
        category="Audio",
        price=150.00,
        image_url="https://images.unsplash.com/photo-1583394838336-acd977736f90?q=80&w=800&auto=format&fit=crop",
        badge="Sold Out",
        sold_out=True,
        description="Studio-grade acoustics distilled into a form factor of pure restraint.",
    ),
    Product(
        id="lumina-x1",
        name="Lumina X1",
        category="Photography",
        price=899.00,
        image_url="https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=800&auto=format&fit=crop",
        badge="3D View",
        description="A full-frame soul in a mirrorless body — the definitive creative instrument.",
    ),
    Product(
        id="urban-jacket",
        name="Urban Protocol Jacket",
        category="Apparel",
        price=420.00,
        image_url="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800&auto=format&fit=crop",
        badge="FW24",
        description="Technical shell woven from recycled Italian gabardine — city-ready armor.",
    ),
    Product(
        id="noir-backpack",
        name="Noir Carbon Pack",
        category="Accessories",
        price=275.00,
        image_url="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800&auto=format&fit=crop",
        description="Carbon-fiber chassis, Horween leather trim — minimalism without compromise.",
    ),
    Product(
        id="orbit-shades",
        name="Orbit Shades",
        category="Eyewear",
        price=195.00,
        image_url="https://images.unsplash.com/photo-1511499767150-a48a237f0083?q=80&w=800&auto=format&fit=crop",
        description="Hand-polished acetate frames with polarised mineral-glass lenses.",
    ),
    Product(
        id="obsidian-fragrance",
        name="Obsidian No. 7",
        category="Fragrance",
        price=240.00,
        image_url="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=800&auto=format&fit=crop",
        badge="New",
        description="Oud, black amber, and vetiver — a scent that commands every room.",
    ),
]


@router.get("/products", response_model=List[Product])
async def get_products():
    """Return the full catalogue of luxury items."""
    return PRODUCTS
