import os
import json
import re
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv(override=True)

DEFAULT_CORS_ORIGIN_REGEX = (
    r"^https://qunt-nexus-(?:[a-z0-9]{9}|git-[a-z0-9-]+)-"
    r"patelpushpraj35-2707s-projects\.vercel\.app$"
)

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


def load_cors_origin_regex() -> Optional[str]:
    configured = os.getenv("CORS_ORIGIN_REGEX")
    if configured is None:
        return DEFAULT_CORS_ORIGIN_REGEX
    if not configured.strip():
        return None
    try:
        re.compile(configured)
    except re.error as exc:
        raise ValueError("CORS_ORIGIN_REGEX must be a valid regular expression.") from exc
    return configured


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
    CORS_ORIGIN_REGEX: Optional[str] = load_cors_origin_regex()

settings = Settings()
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
