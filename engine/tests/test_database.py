from datetime import UTC, datetime
from decimal import Decimal

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker

from app.db.models import AssetClass, Instrument, Portfolio, Transaction, TransactionType, User
from app.db.session import build_async_engine, normalize_database_url


def test_normalize_supabase_url_for_asyncpg() -> None:
    url = normalize_database_url(
        "postgresql://db-user:placeholder@db.example.com:6543/postgres?sslmode=require"
    )

    assert url.drivername == "postgresql+asyncpg"
    assert url.query["ssl"] == "require"
    assert url.query["prepared_statement_cache_size"] == "0"
    assert "sslmode" not in url.query


@pytest.mark.asyncio
async def test_async_engine_accepts_pooler_url_without_connecting() -> None:
    engine = build_async_engine(
        "postgresql://db-user:placeholder@pooler.example.com:6543/postgres?sslmode=require"
    )
    try:
        assert engine.url.drivername == "postgresql+asyncpg"
        assert engine.url.query["prepared_statement_cache_size"] == "0"
        connect_args = engine.sync_engine.dialect.create_connect_args(engine.url)[1]
        assert connect_args["ssl"] == "require"
        assert connect_args["prepared_statement_cache_size"] == 0
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_user_portfolio_transaction_round_trip(
    database_session_factory: async_sessionmaker[AsyncSession],
) -> None:
    async with database_session_factory() as session:
        async with session.begin():
            user = User(email="test@example.com")
            session.add(user)
            await session.flush()

            portfolio = Portfolio(user_id=user.id, name="Test portfolio")
            instrument = Instrument(
                symbol="TEST",
                name="Test instrument",
                asset_class=AssetClass.EQUITY,
            )
            session.add_all([portfolio, instrument])
            await session.flush()

            transaction = Transaction(
                user_id=user.id,
                portfolio_id=portfolio.id,
                symbol=instrument.symbol,
                type=TransactionType.BUY,
                qty=Decimal("2.0000"),
                price=Decimal("125.5000"),
                fees=Decimal("1.0000"),
                traded_at=datetime(2026, 1, 2, tzinfo=UTC),
            )
            session.add(transaction)
            await session.flush()

            saved_user = await session.scalar(select(User).where(User.id == user.id))
            saved_portfolio = await session.scalar(
                select(Portfolio).where(Portfolio.id == portfolio.id)
            )
            saved_transaction = await session.scalar(
                select(Transaction).where(Transaction.id == transaction.id)
            )

            assert saved_user is not None
            assert saved_user.email == "test@example.com"
            assert saved_portfolio is not None
            assert saved_portfolio.name == "Test portfolio"
            assert saved_transaction is not None
            assert saved_transaction.type is TransactionType.BUY
            assert saved_transaction.qty == Decimal("2.0000")
            assert saved_transaction.price == Decimal("125.5000")
