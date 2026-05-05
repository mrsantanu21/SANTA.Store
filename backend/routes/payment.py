import asyncio
import uuid
from fastapi import APIRouter
from ..models import PaymentRequest, PaymentResponse

router = APIRouter()


@router.post("/process-payment", response_model=PaymentResponse)
async def process_payment(payload: PaymentRequest):
    """Simulate payment processing with a 2-second delay."""
    await asyncio.sleep(2)
    order_id = f"SANTA-{uuid.uuid4().hex[:8].upper()}"
    return PaymentResponse(
        status="success",
        order_id=order_id,
        message=f"Your order {order_id} has been confirmed. A receipt will be dispatched to {payload.email}.",
    )
