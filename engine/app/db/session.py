from collections.abc import AsyncIterator

from fastapi import Request
from sqlalchemy import URL, make_url
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings

_engine: AsyncEngine | None = None
_session_factory: async_sessionmaker[AsyncSession] | None = None


def normalize_database_url(database_url: str) -> URL:
    url = make_url(database_url)
    if url.drivername not in {"postgres", "postgresql", "postgresql+asyncpg"}:
        raise ValueError("DATABASE_URL must use PostgreSQL")

    query = dict(url.query)
    ssl_mode = query.pop("sslmode", None)
    if ssl_mode is not None and "ssl" not in query:
        query["ssl"] = ssl_mode
    query["prepared_statement_cache_size"] = "0"
    return url.set(drivername="postgresql+asyncpg", query=query)


def build_async_engine(database_url: str) -> AsyncEngine:
    return create_async_engine(
        normalize_database_url(database_url),
        connect_args={"statement_cache_size": 0},
        pool_pre_ping=True,
    )


def get_engine() -> AsyncEngine:
    global _engine, _session_factory

    if _engine is None:
        database_url = get_settings().database_url
        if not database_url:
            raise RuntimeError("DATABASE_URL is not configured")
        _engine = build_async_engine(database_url)
        _session_factory = async_sessionmaker(_engine, expire_on_commit=False)
    return _engine


def get_session_factory() -> async_sessionmaker[AsyncSession]:
    get_engine()
    session_factory = _session_factory
    if session_factory is None:
        raise RuntimeError("The database session factory was not initialized")
    return session_factory


async def get_db(request: Request) -> AsyncIterator[AsyncSession | None]:
    settings = request.app.state.settings
    if settings.env == "local" and not settings.database_url:
        yield None
        return

    async with get_session_factory()() as session:
        yield session


async def dispose_engine() -> None:
    global _engine, _session_factory

    if _engine is not None:
        await _engine.dispose()
        _engine = None
        _session_factory = None
