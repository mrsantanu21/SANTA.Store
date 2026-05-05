# ─── Stage: Build & Run ────────────────────────────────────────────────────
FROM python:3.11-slim

# Prevent .pyc files and enable real-time logging
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Default port (Cloud Run overrides this with $PORT env var)
ENV PORT=8080

# JWT secret — ALWAYS override this via Cloud Run env var / Secret Manager
ENV JWT_SECRET="santa-super-secret-key-change-in-prod-2024"

# Working directory
WORKDIR /app

# Install Python dependencies first (layer-cached unless requirements change)
COPY backend/requirements.txt /app/backend/requirements.txt
RUN pip install --no-cache-dir -r /app/backend/requirements.txt

# Copy application source
COPY backend/ /app/backend/
COPY frontend/ /app/frontend/

# Cloud Run sets $PORT at runtime — use shell form so the variable expands
CMD ["sh", "-c", "uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
