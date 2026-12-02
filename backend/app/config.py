import os
import json
from typing import List
from dotenv import load_dotenv

load_dotenv(override=True)

DEFAULT_CORS_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3001",
]


def load_cors_origins() -> List[str]:
    configured = os.getenv("CORS_ORIGINS")
    if not configured:
        return DEFAULT_CORS_ORIGINS
    try:
        origins = json.loads(configured)
    except json.JSONDecodeError as exc:
        raise ValueError("CORS_ORIGINS must be a JSON array of origin strings.") from exc
    if not isinstance(origins, list) or not all(isinstance(origin, str) and origin for origin in origins):
        raise ValueError("CORS_ORIGINS must be a JSON array of non-empty origin strings.")
    return origins


class Settings:
    PROJECT_NAME: str = "QuantNexus"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "quantnexus_super_secret_jwt_key_development_change_in_production_2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./quantnexus.db")
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads"))
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    GEMINI_FALLBACK_MODEL: str = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite")
    CORS_ORIGINS: List[str] = load_cors_origins()

settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
