import re
from fastapi import APIRouter
from ..models import ChatMessage, ChatResponse

router = APIRouter()

# ── Keyword response map (ordered by priority) ────────────────────────────────
RESPONSES = [
    (
        r"\b(hello|hi|hey|good\s+morning|good\s+evening)\b",
        "Good day. Welcome to SANTA., where every acquisition is an investment in your personal legacy. How may I assist you today?",
    ),
    (
        r"\b(material|fabric|textile|made\s+of|composition)\b",
        "Our pieces are composed exclusively of Italian silk, hand-sourced cashmere from the Mongolian highlands, and Japanese selvedge denim — each fibre chosen for its uncompromising character.",
    ),
    (
        r"\b(price|cost|how\s+much|budget|afford|expensive)\b",
        "At SANTA., we do not speak of 'prices' — we speak of *investment pieces*. Each creation represents timeless value that appreciates with wear, not unlike a fine piece of art.",
    ),
    (
        r"\b(shipping|deliver|dispatch|arrival|when\s+will)\b",
        "Every order is dispatched via our white-glove courier partners, arriving in signature packaging within 2–4 business days domestically, and 5–7 internationally. Discretion is guaranteed.",
    ),
    (
        r"\b(size|fit|measurement|tailoring|bespoke|alter)\b",
        "We offer a complimentary bespoke tailoring consultation for all garments. Our master artisans will ensure each piece is calibrated precisely to your silhouette.",
    ),
    (
        r"\b(recommend|suggest|advice|help\s+me\s+choose|what\s+should)\b",
        "Allow me to curate a selection based on your aesthetic sensibility. Could you share what occasion — or emotion — you wish to dress for? I shall do the rest.",
    ),
    (
        r"\b(return|refund|exchange|policy)\b",
        "We offer a generous 30-day return window. Simply place the piece back in its original packaging — our courier will collect it at your convenience, entirely at our expense.",
    ),
    (
        r"\b(new|latest|drop|collection|season|fw24|ss25)\b",
        "Our FW24 collection, 'Urban Protocol', has just landed — a meditation on technical precision and metropolitan elegance. Shall I walk you through its highlights?",
    ),
    (
        r"\b(sale|discount|offer|promo|code|coupon)\b",
        "SANTA. is proud to stand apart from the culture of perpetual discounting. However, members of our private Archive Sale receive exclusive access to curated markdowns each season.",
    ),
    (
        r"\b(thank|thanks|appreciate|perfect|wonderful)\b",
        "The pleasure is entirely ours. Please do not hesitate to reach out — SANTA. is yours to command.",
    ),
    (
        r"\b(bye|goodbye|farewell|that.s\s+all|no\s+more)\b",
        "Until we meet again. May every day be dressed with intention. Au revoir.",
    ),
]

FALLBACK = (
    "A most intriguing enquiry. Allow me a moment to consult with our senior stylist — "
    "or feel free to reach us directly via the Contact page, where a SANTA. concierge will "
    "respond within the hour."
)


def get_reply(message: str) -> str:
    text = message.lower()
    for pattern, response in RESPONSES:
        if re.search(pattern, text, re.IGNORECASE):
            return response
    return FALLBACK


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatMessage):
    """AI Concierge — sophisticated keyword-matched personal shopper."""
    reply = get_reply(payload.message.strip())
    return ChatResponse(reply=reply)
