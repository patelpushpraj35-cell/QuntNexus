import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi.testclient import TestClient
from app.main import app


def test_vercel_deployment_origins_pass_preflight():
    origins = [
        "https://qunt-nexus-abcdefgh1-patelpushpraj35-2707s-projects.vercel.app",
        "https://qunt-nexus-git-main-patelpushpraj35-2707s-projects.vercel.app",
    ]

    with TestClient(app) as client:
        for origin in origins:
            response = client.options(
                "/api/auth/login",
                headers={
                    "Origin": origin,
                    "Access-Control-Request-Method": "POST",
                    "Access-Control-Request-Headers": "content-type",
                },
            )

            assert response.status_code == 200
            assert response.headers["access-control-allow-origin"] == origin


def test_unrelated_vercel_project_origin_is_rejected():
    origin = "https://qunt-nexus-abcdefgh1-attacker.vercel.app"

    with TestClient(app) as client:
        response = client.options(
            "/api/auth/login",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "content-type",
            },
        )

    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers
