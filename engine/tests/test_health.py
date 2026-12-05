from unittest.mock import AsyncMock

import pytest
from fastapi.testclient import TestClient

from app.api.v1 import health
from app.main import create_app


def test_health_returns_ok_and_request_id(client: TestClient) -> None:
    response = client.get("/v1/health", headers={"X-Request-ID": "test-request-1"})

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
    assert response.headers["X-Request-ID"] == "test-request-1"


def test_ready_returns_503_when_database_is_unavailable(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(health, "check_database", AsyncMock(return_value=False))

    response = client.get("/v1/ready")

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "DATABASE_UNAVAILABLE"


def test_ready_returns_ok_when_database_is_available(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(health, "check_database", AsyncMock(return_value=True))

    response = client.get("/v1/ready")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_not_found_uses_error_envelope(client: TestClient) -> None:
    response = client.get("/not-found")

    assert response.status_code == 404
    assert set(response.json()) == {"error"}
    assert response.json()["error"]["code"] == "HTTP_404"


def test_docs_are_available(client: TestClient) -> None:
    response = client.get("/docs")

    assert response.status_code == 200
    assert "swagger-ui" in response.text


def test_cors_allows_configured_origin_only(client: TestClient) -> None:
    allowed = client.options(
        "/v1/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )
    disallowed = client.options(
        "/v1/health",
        headers={
            "Origin": "http://example.com",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert allowed.headers["Access-Control-Allow-Origin"] == "http://localhost:5173"
    assert "Access-Control-Allow-Origin" not in disallowed.headers


def test_validation_error_uses_error_envelope() -> None:
    app = create_app()

    @app.get("/test-validation")
    async def validation_endpoint(value: int) -> dict[str, int]:
        return {"value": value}

    with TestClient(app) as client:
        response = client.get("/test-validation", params={"value": "invalid"})

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
    assert response.json()["error"]["details"]["errors"]
