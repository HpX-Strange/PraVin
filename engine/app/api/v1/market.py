from typing import Annotated, Literal

from fastapi import APIRouter, Query

from app.mocks import history, market_quotes, watchlist
from app.schemas import MarketSearchResult, OHLCPoint, Quote

router = APIRouter(prefix="/v1/market", tags=["market"])
MarketRange = Literal["1M", "6M", "1Y", "5Y"]
MarketInterval = Literal["day", "week", "month"]

SYMBOL_NAMES = {
    "NIFTY 50": "NIFTY 50",
    "SENSEX": "SENSEX",
    "RELIANCE": "Reliance Industries",
    "HDFCBANK": "HDFC Bank",
    "GOLDBEES": "Gold ETF",
    "TCS": "Tata Consultancy",
    "INFY": "Infosys",
    "NIFTYBEES": "Nifty 50 ETF",
    "ITC": "ITC Ltd",
    "LT": "Larsen and Toubro",
    "ICICIBANK": "ICICI Bank",
    "MARUTI": "Maruti Suzuki",
    "SBIN": "State Bank of India",
}
SYMBOL_INITIALS = {quote.symbol.upper(): quote.initials for quote in market_quotes}
SYMBOL_INITIALS.update({row.symbol.upper(): row.initials for row in watchlist})


@router.get("/quotes", response_model=list[Quote], summary="Get market quotes")
async def get_quotes(symbols: str | None = None) -> list[Quote]:
    quotes_by_symbol = {quote.symbol.upper(): quote for quote in market_quotes}
    quotes_by_symbol.update({row.symbol.upper(): row for row in watchlist})
    if symbols is None:
        return list(quotes_by_symbol.values())
    requested = [symbol.strip().upper() for symbol in symbols.split(",") if symbol.strip()]
    return [quotes_by_symbol[symbol] for symbol in requested if symbol in quotes_by_symbol]


@router.get(
    "/search",
    response_model=list[MarketSearchResult],
    summary="Search market symbols",
)
async def search_market(q: Annotated[str, Query(min_length=1)]) -> list[MarketSearchResult]:
    query = q.strip().casefold()
    return [
        MarketSearchResult(
            symbol=symbol,
            name=name,
            initials=SYMBOL_INITIALS[symbol],
        )
        for symbol, name in SYMBOL_NAMES.items()
        if query in symbol.casefold() or query in name.casefold()
    ]


@router.get(
    "/history/{symbol}",
    response_model=list[OHLCPoint],
    summary="Get market price history",
)
async def get_market_history(
    symbol: str,
    range_key: Annotated[MarketRange, Query(alias="range")] = "1Y",
    interval: MarketInterval = "month",
) -> list[OHLCPoint]:
    del symbol, interval
    counts: dict[MarketRange, int] = {"1M": 1, "6M": 6, "1Y": 12, "5Y": 12}
    return history[-counts[range_key] :]
