import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import httpx

from app.config import settings
from app.database import engine, Base, SessionLocal
from app.routes import (
    auth_routes, chapter_routes, quiz_routes, assignment_routes,
    quantum_lab_routes, student_routes, admin_routes, tutor_routes
)
from app.seed import seed_database
from app.models import Chapter

# Create tables
Base.metadata.create_all(bind=engine)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: ensure seed data exists
    db = SessionLocal()
    try:
        count = db.query(Chapter).count()
        if count == 0:
            print("No chapters found in database. Running initial seed...")
            seed_database()
        else:
            print(f"Database populated with {count} chapters.")
    finally:
        db.close()
    async with httpx.AsyncClient(
        timeout=httpx.Timeout(30.0, connect=5.0),
        limits=httpx.Limits(max_keepalive_connections=10, keepalive_expiry=30.0),
    ) as gemini_http_client:
        app.state.gemini_http_client = gemini_http_client
        yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="QuantNexus - Personalized Quantum Computing Learning Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=settings.CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure upload directory exists and mount static files
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include Routers
app.include_router(auth_routes.router)
app.include_router(chapter_routes.router)
app.include_router(quiz_routes.router)
app.include_router(assignment_routes.router)
app.include_router(quantum_lab_routes.router)
app.include_router(student_routes.router)
app.include_router(admin_routes.router)
app.include_router(tutor_routes.router)
app.include_router(quantum_lab_routes.execute_router)

@app.get("/")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "status": "online",
        "version": "1.0.0",
        "docs_url": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
