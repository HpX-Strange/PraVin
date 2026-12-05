from fastapi import APIRouter, Depends

from app.api.v1.ai import router as ai_router
from app.api.v1.alerts import router as alerts_router
from app.api.v1.auth import router as auth_router
from app.api.v1.health import router as health_router
from app.api.v1.market import router as market_router
from app.api.v1.portfolios import router as portfolios_router
from app.api.v1.watchlist import router as watchlist_router
from app.core.deps import get_current_user, get_owned_portfolio

router = APIRouter()
router.include_router(health_router)
router.include_router(auth_router)
router.include_router(portfolios_router, dependencies=[Depends(get_owned_portfolio)])
router.include_router(market_router, dependencies=[Depends(get_current_user)])
router.include_router(watchlist_router, dependencies=[Depends(get_current_user)])
router.include_router(alerts_router, dependencies=[Depends(get_current_user)])
router.include_router(ai_router, dependencies=[Depends(get_current_user)])
