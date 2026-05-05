import os
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

from .routes.auth import router as auth_router
from .routes.products import router as products_router
from .routes.payment import router as payment_router
from .routes.chat import router as chat_router
from .routes.contact import router as contact_router

app = FastAPI(
    title="SANTA. API",
    description="Backend API for the SANTA luxury e-commerce platform",
    version="1.0.0",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Health Check (Cloud Run startup probe) ────────────────────────────────────
@app.get("/health", tags=["Health"])
async def health():
    return JSONResponse({"status": "ok", "service": "SANTA. API"})

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router,     prefix="/api", tags=["Auth"])
app.include_router(products_router, prefix="/api", tags=["Products"])
app.include_router(payment_router,  prefix="/api", tags=["Payment"])
app.include_router(chat_router,     prefix="/api", tags=["AI Concierge"])
app.include_router(contact_router,  prefix="/api", tags=["Contact"])

# ── Static Files ──────────────────────────────────────────────────────────────
# Use absolute path so it works regardless of the CWD uvicorn is invoked from
_BASE_DIR = Path(__file__).resolve().parent.parent  # /app
_FRONTEND  = _BASE_DIR / "frontend"

if _FRONTEND.exists():
    app.mount("/", StaticFiles(directory=str(_FRONTEND), html=True), name="frontend")
else:
    # Fallback: emit a warning instead of crashing during testing
    import warnings
    warnings.warn(f"Frontend directory not found at {_FRONTEND}. Static files will not be served.")
