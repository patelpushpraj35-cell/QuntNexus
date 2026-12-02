import asyncio
import unittest
from unittest.mock import patch

import httpx

from app.config import settings
from app.services.gemini_service import GeminiService


class GeminiServiceTests(unittest.TestCase):
    def test_falls_back_when_primary_model_is_unavailable(self):
        requested_models = []

        def handle_request(request):
            model = request.url.path.split("/models/")[1].split(":")[0]
            requested_models.append(model)
            if model == "primary-model":
                return httpx.Response(
                    503,
                    json={"error": {"status": "UNAVAILABLE", "message": "Model overloaded"}},
                )
            return httpx.Response(
                200,
                json={
                    "candidates": [
                        {"content": {"parts": [{"text": "  A quantum state can be in superposition.  "}]}}
                    ]
                },
            )

        async def generate():
            async with httpx.AsyncClient(transport=httpx.MockTransport(handle_request)) as client:
                return await GeminiService(client).generate("Explain superposition")

        with (
            patch.object(settings, "GEMINI_API_KEY", "test-key"),
            patch.object(settings, "GEMINI_MODEL", "primary-model"),
            patch.object(settings, "GEMINI_FALLBACK_MODEL", "fallback-model"),
        ):
            result = asyncio.run(generate())

        self.assertEqual(result, "A quantum state can be in superposition.")
        self.assertEqual(requested_models, ["primary-model", "fallback-model"])
