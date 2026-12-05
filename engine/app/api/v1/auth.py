from datetime import timedelta
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, Request
from pydantic import SecretStr
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import DEV_USER_ID
from app.core.errors import AppError
from app.core.security import create_access_token
from app.db.models import User
from app.db.session import get_db
from app.schemas.models import APIModel

router = APIRouter(prefix="/v1/auth", tags=["auth"])
DEV_USER_EMAIL = "dev@folio.local"
DEV_TOKEN_LIFETIME = timedelta(hours=8)


class DevTokenResponse(APIModel):
    access_token: str
    token_type: Literal["bearer"]
    expires_in: int


async def require_local_environment(request: Request) -> None:
    if request.app.state.settings.env != "local":
        raise AppError(
            code="HTTP_404",
            message="Not found",
            status_code=404,
        )


@router.post(
    "/dev-token",
    response_model=DevTokenResponse,
    dependencies=[Depends(require_local_environment)],
    summary="Create a local development access token",
)
async def create_dev_token(
    request: Request,
    db: Annotated[AsyncSession | None, Depends(get_db)],
) -> DevTokenResponse:
    secret: SecretStr | None = request.app.state.settings.jwt_secret
    if secret is None or not secret.get_secret_value():
        raise AppError(
            code="AUTH_CONFIGURATION_ERROR",
            message="Authentication is not configured",
            status_code=500,
        )

    user_id = DEV_USER_ID
    if db is not None:
        result = await db.execute(select(User).where(User.email == DEV_USER_EMAIL))
        user = result.scalar_one_or_none()
        if user is None:
            user = User(email=DEV_USER_EMAIL)
            db.add(user)
            await db.flush()
            await db.commit()
        user_id = user.id

    return DevTokenResponse(
        access_token=create_access_token(user_id, secret, DEV_TOKEN_LIFETIME),
        token_type="bearer",
        expires_in=int(DEV_TOKEN_LIFETIME.total_seconds()),
    )
