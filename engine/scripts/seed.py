import asyncio
from datetime import datetime
from decimal import Decimal
from uuid import NAMESPACE_URL, UUID, uuid5

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import DEV_PORTFOLIO_ID
from app.db.models import AssetClass, Instrument, Portfolio, Transaction, TransactionType, User
from app.db.session import get_session_factory
from app.mocks import holdings, transactions

DEV_USER_EMAIL = "dev@folio.local"
PORTFOLIO_NAME = "Long-term growth"


async def seed() -> None:
    async with get_session_factory()() as session:
        user = await _get_or_create_user(session)
        portfolio = await _get_or_create_portfolio(session, user.id)
        await _ensure_instruments(session)
        await _ensure_transactions(session, user.id, portfolio.id)
        await session.commit()


async def _get_or_create_user(session: AsyncSession) -> User:
    result = await session.execute(select(User).where(User.email == DEV_USER_EMAIL))
    user = result.scalar_one_or_none()
    if user is None:
        user = User(email=DEV_USER_EMAIL)
        session.add(user)
        await session.flush()
    return user


async def _get_or_create_portfolio(session: AsyncSession, user_id: UUID) -> Portfolio:
    result = await session.execute(
        select(Portfolio).where(
            Portfolio.user_id == user_id,
            Portfolio.name == PORTFOLIO_NAME,
        )
    )
    portfolio = result.scalar_one_or_none()
    if portfolio is None:
        portfolio = Portfolio(id=DEV_PORTFOLIO_ID, user_id=user_id, name=PORTFOLIO_NAME)
        session.add(portfolio)
        await session.flush()
    return portfolio


async def _ensure_instruments(session: AsyncSession) -> None:
    symbols = {transaction.symbol for transaction in transactions}
    result = await session.execute(select(Instrument).where(Instrument.symbol.in_(symbols)))
    existing = {instrument.symbol for instrument in result.scalars()}
    holdings_by_symbol = {holding.symbol: holding for holding in holdings}

    for symbol in symbols - existing:
        holding = holdings_by_symbol.get(symbol)
        if holding is None:
            raise ValueError(f"No sample instrument details exist for {symbol}")
        session.add(
            Instrument(
                symbol=symbol,
                name=holding.name,
                asset_class=AssetClass(holding.asset_class),
            )
        )
    await session.flush()


async def _ensure_transactions(
    session: AsyncSession,
    user_id: UUID,
    portfolio_id: UUID,
) -> None:
    ids = {uuid5(NAMESPACE_URL, f"folio-dev:{transaction.id}") for transaction in transactions}
    result = await session.execute(select(Transaction.id).where(Transaction.id.in_(ids)))
    existing = set(result.scalars())

    for sample in transactions:
        transaction_id = uuid5(NAMESPACE_URL, f"folio-dev:{sample.id}")
        if transaction_id in existing:
            continue
        session.add(
            Transaction(
                id=transaction_id,
                user_id=user_id,
                portfolio_id=portfolio_id,
                symbol=sample.symbol,
                type=TransactionType(sample.transaction_type),
                qty=Decimal(str(sample.qty)),
                price=Decimal(str(sample.price)),
                fees=Decimal(str(sample.fees)),
                traded_at=datetime.fromisoformat(f"{sample.date}T00:00:00+00:00"),
            )
        )


if __name__ == "__main__":
    asyncio.run(seed())
