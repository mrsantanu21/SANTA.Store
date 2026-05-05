from pydantic import BaseModel, EmailStr
from typing import List, Optional


class CartItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    image_url: Optional[str] = None


class PaymentRequest(BaseModel):
    cart: List[CartItem]
    total: float
    email: EmailStr


class PaymentResponse(BaseModel):
    status: str
    order_id: str
    message: str


class ChatMessage(BaseModel):
    message: str


class ChatResponse(BaseModel):
    reply: str


class ContactForm(BaseModel):
    name: str
    email: EmailStr
    subject: str
    message: str


class ContactResponse(BaseModel):
    status: str
    message: str
