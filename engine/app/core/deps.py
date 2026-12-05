from typing import Annotated
from uuid import UUID

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import DEV_PORTFOLIO_ID, DEV_USER_ID
from app.core.errors import AppError
from app.core.security import verify_access_token
from app.db.models import Portfolio
from app.db.session import get_db

bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    request: Request,
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(bearer_scheme),
    ],
) -> UUID:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AppError(
            code="INVALID_TOKEN",
            message="A valid bearer token is required",
            status_code=401,
        )

    secret = request.app.state.settings.jwt_secret
    if secret is None or not secret.get_secret_value():
        raise AppError(
            code="AUTH_CONFIGURATION_ERROR",
            message="Authentication is not configured",
            status_code=500,
        )
    return verify_access_token(credentials.credentials, secret)


async def get_owned_portfolio(
    portfolio_id: str,
    request: Request,
    current_user: Annotated[UUID, Depends(get_current_user)],
    db: Annotated[AsyncSession | None, Depends(get_db)],
) -> Portfolio | None:
    try:
        portfolio_uuid = UUID(portfolio_id)
    except ValueError:
        raise AppError(
            code="PORTFOLIO_NOT_FOUND",
            message="Portfolio was not found",
            status_code=404,
        ) from None

    if db is None:
        if (
            request.app.state.settings.env == "local"
            and portfolio_uuid == DEV_PORTFOLIO_ID
            and current_user == DEV_USER_ID
        ):
            return None
        raise AppError(
            code="PORTFOLIO_NOT_FOUND",
            message="Portfolio was not found",
            status_code=404,
        )

    result = await db.execute(
        select(Portfolio).where(
            Portfolio.id == portfolio_uuid,
            Portfolio.user_id == current_user,
        )
    )
    portfolio = result.scalar_one_or_none()
    if portfolio is None:
        raise AppError(
            code="PORTFOLIO_NOT_FOUND",
            message="Portfolio was not found",
            status_code=404,
        )
    return portfolio
