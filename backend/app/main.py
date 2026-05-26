from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.database import connect_to_mongo, close_mongo_connection


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage app lifecycle — connect/disconnect MongoDB."""
    await connect_to_mongo()
    yield
    await close_mongo_connection()


app = FastAPI(
    title="Phishing Detection System API",
    description="Backend for detecting phishing and social engineering attacks.",
    version="2.0.0",
    lifespan=lifespan
)

# ─── Register Routers ────────────────────────────────────────
from app.api.endpoints import detection, honeypot, education, auth, gmail, notifications

app.include_router(detection.router, prefix="/api/v1", tags=["Detection"])
app.include_router(honeypot.router, prefix="/api/v1", tags=["Honeypot"])
app.include_router(education.router, prefix="/api/v1", tags=["Education"])
app.include_router(auth.router, prefix="/api/v1", tags=["Authentication"])
app.include_router(gmail.router, prefix="/api/v1", tags=["Gmail"])
app.include_router(notifications.router, prefix="/api/v1", tags=["Notifications"])

# ─── CORS Configuration ──────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Health Check ─────────────────────────────────────────────
@app.get("/")
def health_check():
    return {"status": "ok", "message": "Phishing Detection System API v2.0 is running."}


@app.get("/api/v1/status")
def get_system_status():
    return {
        "system": "operational",
        "modules": {
            "phishing_detection": "active",
            "honeypot": "standby",
            "authentication": "active",
            "gmail_sync": "active",
            "notifications": "active"
        }
    }
