from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BASE_DIR.parent
RENDERS_DIR = BASE_DIR / "renders"
RENDERS_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

load_dotenv(PROJECT_ROOT / ".env")
load_dotenv(BASE_DIR / ".env")


class Settings:
    """Runtime configuration for Moody Growth Studio."""

    @property
    def gemini_api_key(self) -> str:
        return os.getenv("GEMINI_API_KEY", "").strip()

    @property
    def gemini_text_model(self) -> str:
        return os.getenv("GEMINI_TEXT_MODEL", "gemini-2.5-flash").strip()

    @property
    def veo_fast_model(self) -> str:
        return os.getenv("VEO_FAST_MODEL", "veo-3.1-fast-generate-preview").strip()

    @property
    def veo_standard_model(self) -> str:
        return os.getenv("VEO_STANDARD_MODEL", "veo-3.1-generate-preview").strip()

    @property
    def omni_provider_name(self) -> str:
        return os.getenv("OMNI_PROVIDER_NAME", "Omni Video Adapter").strip()

    @property
    def omni_api_url(self) -> str:
        return os.getenv("OMNI_API_URL", "").strip()

    @property
    def omni_api_key(self) -> str:
        return os.getenv("OMNI_API_KEY", "").strip()

    @property
    def enable_live_trends(self) -> bool:
        return os.getenv("ENABLE_LIVE_GOOGLE_TRENDS", "true").lower() in {"1", "true", "yes"}

    @property
    def has_gemini(self) -> bool:
        return bool(self.gemini_api_key)

    @property
    def has_omni(self) -> bool:
        return bool(self.omni_api_url and self.omni_api_key)


settings = Settings()
