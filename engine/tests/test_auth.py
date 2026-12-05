from collections.abc import AsyncIterator
from datetime import timedelta
from uuid import uuid4

from conftest import TEST_JWT_SECRET, TEST_PORTFOLIO_ID, TEST_USER_ID
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.constants import DEV_PORTFOLIO_ID
from app.core.constants import DEV_USER_ID as LOCAL_DEV_USER_ID
from app.core.security import create_access_token, verify_access_token
from app.db.models import User
from app.db.session import get_db
from app.main import create_app

DEV_USER_ID = uuid4()


class DevTokenSession:
    def __init__(self) -> None:
        self.user: User | None = None
        self.add_count = 0

    async def execute(self, statement: object) -> object:
        del statement
        return FakeResult(self.user)

    def add(self, instance: object) -> None:
        assert isinstance(instance, User)
        self.user = instance
        self.add_count += 1

    async def flush(self) -> None:
        assert self.user is not None
        self.user.id = DEV_USER_ID

    async def commit(self) -> None:
        return


class FakeResult:
    def __init__(self, value: object) -> None:
        self.value = value

    def scalar_one_or_none(self) -> object:
        return self.value


def test_protected_endpoint_without_token_returns_401(client: TestClient) -> None:
    client.headers.pop("Authorization")

    response = client.get("/v1/market/quotes")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "INVALID_TOKEN"


def test_protected_endpoint_with_bad_token_returns_401(client: TestClient) -> None:
    client.headers["Authorization"] = "Bearer not-a-valid-token"

    response = client.get("/v1/market/quotes")

    assert response.status_code == 401
    assert response.json()["error"]["code"] == "INVALID_TOKEN"


def test_expired_token_returns_401(client: TestClient) -> None:
    token = create_access_token(TEST_USER_ID, TEST_JWT_SECRET, timedelta(seconds=-1))
    client.headers["Authorization"] = " ".join(("Bearer", token))

    response = client.get("/v1/market/quotes")

    assert response.status_code == 401


def test_owned_portfolio_is_available_with_valid_token(client: TestClient) -> None:
    client.headers["Authorization"] = " ".join(
        (
            "Bearer",
            create_access_token(TEST_USER_ID, TEST_JWT_SECRET, timedelta(hours=1)),
        )
    )

    response = client.get(f"/v1/portfolios/{TEST_PORTFOLIO_ID}/summary")

    assert response.status_code == 200
    assert response.json()["totalValue"] == 1_248_300


def test_another_users_portfolio_is_not_found(client: TestClient) -> None:
    token = create_access_token(uuid4(), TEST_JWT_SECRET, timedelta(hours=1))
    client.headers["Authorization"] = " ".join(("Bearer", token))

    response = client.get(f"/v1/portfolios/{TEST_PORTFOLIO_ID}/summary")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "PORTFOLIO_NOT_FOUND"


def test_dev_token_is_not_found_outside_local_environment() -> None:
    app = create_app(Settings(env="production", jwt_secret=TEST_JWT_SECRET))

    with TestClient(app) as client:
        response = client.post("/v1/auth/dev-token")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "HTTP_404"


def test_local_dev_token_reuses_user_and_is_valid_for_eight_hours() -> None:
    session = DevTokenSession()

    async def override_get_db() -> AsyncIterator[DevTokenSession]:
        yield session

    app = create_app(Settings(env="local", jwt_secret=TEST_JWT_SECRET))
    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as client:
        first_response = client.post("/v1/auth/dev-token")
        second_response = client.post("/v1/auth/dev-token")

    assert first_response.status_code == 200
    assert second_response.status_code == 200
    first_token = first_response.json()["accessToken"]
    assert verify_access_token(first_token, TEST_JWT_SECRET) == DEV_USER_ID
    assert first_response.json()["expiresIn"] == 8 * 60 * 60
    assert session.add_count == 1


def test_local_demo_works_without_a_database() -> None:
    app = create_app(Settings(env="local", jwt_secret=TEST_JWT_SECRET))

    with TestClient(app) as client:
        token_response = client.post("/v1/auth/dev-token")
        client.headers["Authorization"] = f"Bearer {token_response.json()['accessToken']}"
        summary_response = client.get(f"/v1/portfolios/{DEV_PORTFOLIO_ID}/summary")
        holdings_response = client.get(f"/v1/portfolios/{DEV_PORTFOLIO_ID}/holdings")

    assert token_response.status_code == 200
    assert verify_access_token(token_response.json()["accessToken"], TEST_JWT_SECRET) == (
        LOCAL_DEV_USER_ID
    )
    assert summary_response.status_code == 200
    assert summary_response.json()["totalValue"] == 1_248_300
    assert holdings_response.status_code == 200
    assert len(holdings_response.json()) == 6
