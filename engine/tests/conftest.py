from collections.abc import AsyncIterator, Iterator
from datetime import timedelta
from types import SimpleNamespace
from uuid import UUID, uuid4

import pytest
import pytest_asyncio
from fastapi.testclient import TestClient
from pydantic import SecretStr
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.core.config import Settings, get_settings
from app.core.security import create_access_token
from app.db import Base
from app.db.session import build_async_engine, get_db
from app.main import create_app

TEST_USER_ID = uuid4()
TEST_PORTFOLIO_ID = UUID("11111111-1111-4111-8111-111111111111")
TEST_JWT_SECRET = SecretStr("test-jwt-secret-for-unit-tests-32")


class FakeResult:
    def __init__(self, value: object) -> None:
        self.value = value

    def scalar_one_or_none(self) -> object:
        return self.value


class FakeSession:
    async def execute(self, statement: object) -> FakeResult:
        params = statement.compile().params  # type: ignore[attr-defined]
        if TEST_USER_ID in params.values() and TEST_PORTFOLIO_ID in params.values():
            return FakeResult(SimpleNamespace(id=TEST_PORTFOLIO_ID, user_id=TEST_USER_ID))
        return FakeResult(None)


@pytest.fixture
def client() -> Iterator[TestClient]:
    async def override_get_db() -> AsyncIterator[FakeSession]:
        yield FakeSession()

    app = create_app(Settings(env="local", jwt_secret=TEST_JWT_SECRET))
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        token = create_access_token(TEST_USER_ID, TEST_JWT_SECRET, timedelta(hours=1))
        test_client.headers["Authorization"] = " ".join(("Bearer", token))
        yield test_client


@pytest_asyncio.fixture
async def database_session_factory() -> AsyncIterator[async_sessionmaker[AsyncSession]]:
    database_url = get_settings().database_url
    if not database_url:
        pytest.skip("DATABASE_URL is required for the isolated PostgreSQL integration test")

    schema_name = f"test_{uuid4().hex}"
    engine = build_async_engine(database_url)
    schema_created = False
    try:
        async with engine.begin() as connection:
            await connection.execute(text(f'CREATE SCHEMA "{schema_name}"'))
        schema_created = True

        schema_engine = engine.execution_options(schema_translate_map={None: schema_name})
        async with schema_engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)

        yield async_sessionmaker(schema_engine, expire_on_commit=False)
    finally:
        try:
            if schema_created:
                async with engine.begin() as connection:
                    await connection.execute(text(f'DROP SCHEMA "{schema_name}" CASCADE'))
        finally:
            await engine.dispose()
