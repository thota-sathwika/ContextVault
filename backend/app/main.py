
import os
from pathlib import Path

import sentry_sdk
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sentry_sdk.integrations.google_genai import GoogleGenAIIntegration

# --------------------------------------------------
# Environment configuration
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env", override=True)

SENTRY_DSN = os.getenv("SENTRY_DSN")

# --------------------------------------------------
# Sentry monitoring
# --------------------------------------------------

if SENTRY_DSN:
    sentry_sdk.init(
        dsn=SENTRY_DSN,
        environment=os.getenv("SENTRY_ENVIRONMENT", "development"),
        traces_sample_rate=1.0,
        integrations=[GoogleGenAIIntegration()],
        data_collection={
            "user_info": False,
            "http_headers": {"request": {"mode": "off"}},
            "cookies": {"mode": "off"},
            "url_query_params": {"mode": "off"},
            "http_bodies": [],
            "gen_ai": {"inputs": False, "outputs": False},
            "mcp": {"inputs": False, "outputs": False},
            "database_query_data": False,
            "stack_frame_variables": False,
        },
    )
    print("Sentry monitoring initialized.")
else:
    print("Warning: SENTRY_DSN missing. Sentry disabled.")

# --------------------------------------------------
# Application imports
# --------------------------------------------------

from app.database.mongodb import test_connection
from app.api.memories import router as memories_router

# --------------------------------------------------
# FastAPI application
# --------------------------------------------------

app = FastAPI(
    title="ContextVault API",
    description="AI Agent Memory Intelligence Platform",
    version="1.0.0",
)

# --------------------------------------------------
# CORS configuration
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
   allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://contextvault-agent-memory-iwefftgie-thota-sathwika.vercel.app",
    "https://contextvault-agent-memory-lvowza61f-thota-sathwika.vercel.app",
],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# --------------------------------------------------
# API routes
# --------------------------------------------------

app.include_router(memories_router)


@app.get("/")
def root():
    return {
        "message": "Welcome to ContextVault API",
        "status": "running",
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "ContextVault Backend",
    }


@app.get("/api/db-health")
def database_health():
    try:
        test_connection()

        return {
            "status": "connected",
            "database": "contextvault",
        }

    except Exception as exc:
        return {
            "status": "error",
            "error_type": type(exc).__name__,
            "details": str(exc),
        }
