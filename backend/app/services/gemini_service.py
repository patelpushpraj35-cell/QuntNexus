import httpx
from typing import List, Optional

from app.config import settings


class GeminiConfigurationError(RuntimeError):
    pass


class GeminiService:
    def __init__(self, client: httpx.AsyncClient):
        self.client = client

    @staticmethod
    def is_configured() -> bool:
        key = (settings.GEMINI_API_KEY or "").strip()
        return bool(key and "YOUR_GEMINI_API_KEY" not in key)

    async def generate(self, message: str, history: Optional[List[dict]] = None,
                       system_instruction: str = "", context: str = "") -> str:
        if not self.is_configured():
            raise GeminiConfigurationError(
                "GEMINI_API_KEY is not configured. Copy backend/.env.example to backend/.env "
                "and set GEMINI_API_KEY to a valid Google Gemini API key."
            )

        contents = []
        for item in history or []:
            role = "model" if item.get("role") == "assistant" else "user"
            contents.append({"role": role, "parts": [{"text": str(item.get("content", ""))}]})

        prompt = message
        if context:
            prompt = f"{context}\n\nStudent request:\n{message}"
        contents.append({"role": "user", "parts": [{"text": prompt}]})

        payload = {
            "systemInstruction": {"parts": [{"text": system_instruction}]},
            "contents": contents,
            "generationConfig": {"temperature": 0.3, "maxOutputTokens": 1024},
        }

        models = [settings.GEMINI_MODEL]
        fallback_model = (settings.GEMINI_FALLBACK_MODEL or "").strip()
        if fallback_model and fallback_model not in models:
            models.append(fallback_model)

        response = None
        for model in models:
            url = (
                "https://generativelanguage.googleapis.com/v1beta/models/"
                f"{model}:generateContent"
            )
            try:
                response = await self.client.post(
                    url,
                    headers={"X-goog-api-key": settings.GEMINI_API_KEY},
                    json=payload,
                )
            except httpx.TimeoutException as exc:
                raise RuntimeError("Gemini timed out. Please retry in a moment.") from exc
            except httpx.RequestError as exc:
                raise RuntimeError("Could not connect to Gemini. Check network connectivity.") from exc

            if response.status_code != 503:
                break

        if response is None:
            raise RuntimeError("Gemini did not return a response.")
        if response.status_code == 429:
            raise RuntimeError("Gemini rate limit reached. Please wait and retry.")
        if response.status_code in (401, 403):
            raise RuntimeError("Gemini authentication failed. Verify GEMINI_API_KEY and API access.")
        if response.status_code >= 400:
            try:
                provider_message = response.json().get("error", {}).get("message")
            except (ValueError, AttributeError):
                provider_message = None
            detail = provider_message or response.reason_phrase
            raise RuntimeError(f"Gemini request failed (HTTP {response.status_code}): {detail}")

        data = response.json()
        try:
            return data["candidates"][0]["content"]["parts"][0]["text"].strip()
        except (KeyError, IndexError, TypeError):
            raise RuntimeError("Gemini returned an empty or unexpected response.")
