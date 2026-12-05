from datetime import UTC, datetime, timedelta
from uuid import UUID

import jwt
from pydantic import SecretStr

from app.core.errors import AppError


def create_access_token(user_id: UUID, secret: SecretStr, expires_in: timedelta) -> str:
    return jwt.encode(
        {"sub": str(user_id), "exp": datetime.now(UTC) + expires_in},
        secret.get_secret_value(),
        algorithm="HS256",
    )


def verify_access_token(token: str, secret: SecretStr) -> UUID:
    try:
        claims = jwt.decode(
            token,
            secret.get_secret_value(),
            algorithms=["HS256"],
            options={"require": ["exp", "sub"]},
        )
        return UUID(claims["sub"])
    except (jwt.InvalidTokenError, KeyError, TypeError, ValueError):
        raise AppError(
            code="INVALID_TOKEN",
            message="A valid bearer token is required",
            status_code=401,
        ) from None
