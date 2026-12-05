from __future__ import annotations

import json
import re
from typing import Any, Callable, TypeVar
from pydantic import BaseModel

from app.config import settings

T = TypeVar("T", bound=BaseModel)


def _strip_json_fences(raw: str) -> str:
    text = raw.strip()
    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match:
        return match.group(1).strip()
    return text


def generate_structured(
    system_prompt: str,
    user_prompt: str,
    response_model: type[T],
    fallback_fn: Callable[[], T],
) -> tuple[T, str]:
    """Use Gemini structured JSON generation when configured, otherwise call fallback_fn."""
    if not settings.has_gemini:
        return fallback_fn(), "demo_fallback"

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.gemini_api_key)
        response = client.models.generate_content(
            model=settings.gemini_text_model,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                response_mime_type="application/json",
                response_schema=response_model,
                temperature=0.6,
            ),
        )
        raw = response.text or ""
        parsed = response_model.model_validate_json(_strip_json_fences(raw))
        return parsed, f"gemini:{settings.gemini_text_model}"
    except Exception:
        return fallback_fn(), "demo_fallback"


def generate_chat_reply(
    system_prompt: str,
    user_prompt: str,
    fallback_fn: Callable[[], str],
) -> tuple[str, str]:
    """Use Gemini text generation for conversational turns, with clean fallback."""
    if not settings.has_gemini:
        return fallback_fn(), "demo_fallback"

    try:
        from google import genai
        from google.genai import types

        client = genai.Client(api_key=settings.gemini_api_key)
        response = client.models.generate_content(
            model=settings.gemini_text_model,
            contents=user_prompt,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.7,
            ),
        )
        text = (response.text or "").strip()
        if not text:
            return fallback_fn(), "demo_fallback"
        return text, f"gemini:{settings.gemini_text_model}"
    except Exception:
        return fallback_fn(), "demo_fallback"


def safe_json_dumps(data: Any) -> str:
    return json.dumps(data, indent=2, ensure_ascii=False)
