from typing import Literal

import structlog
from fastapi import APIRouter
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import get_settings
from app.core.errors import AppError
from app.db.session import get_engine

router = APIRouter()
logger = structlog.get_logger(__name__)


class HealthResponse(BaseModel):
    status: Literal["ok"]


async def check_database() -> bool:
    if not get_settings().database_url:
        return False

    try:
        async with get_engine().connect() as connection:
            result = await connection.execute(text("SELECT 1"))
            value: object = result.scalar_one()
            return value == 1
    except SQLAlchemyError as exc:
        logger.warning("database_readiness_failed", error=str(exc))
        return False


@router.get("/v1/health", response_model=HealthResponse, tags=["health"], summary="Check liveness")
async def health() -> HealthResponse:
    return HealthResponse(status="ok")


@router.get("/v1/ready", response_model=HealthResponse, tags=["health"], summary="Check readiness")
async def ready() -> HealthResponse:
    if not await check_database():
        raise AppError(
            code="DATABASE_UNAVAILABLE",
            message="The database is not ready",
            status_code=503,
        )
    return HealthResponse(status="ok")
