from fastapi import APIRouter, HTTPException, status

from app.mocks import holdings, market_quotes, watchlist
from app.schemas import WatchlistCreate, WatchRow

router = APIRouter(prefix="/v1/watchlist", tags=["watchlist"])


@router.get("", response_model=list[WatchRow], summary="List watchlist symbols")
async def get_watchlist() -> list[WatchRow]:
    return watchlist


@router.post(
    "",
    response_model=WatchRow,
    status_code=status.HTTP_201_CREATED,
    summary="Add a symbol to the watchlist",
)
async def add_watchlist_symbol(payload: WatchlistCreate) -> WatchRow:
    symbol = payload.symbol.strip().upper()
    if any(row.symbol.upper() == symbol for row in watchlist):
        raise HTTPException(status_code=409, detail="Symbol is already on the watchlist")

    quote = next((item for item in market_quotes if item.symbol.upper() == symbol), None)
    if quote is None:
        row = WatchRow(
            symbol=symbol,
            name="Quote unavailable",
            initials=symbol[:2],
            price=0,
            day_pct=0,
            range_pos=0,
            spark=[0, 0, 0, 0, 0, 0, 0],
        )
    else:
        row = WatchRow(
            symbol=quote.symbol,
            name=next(
                (holding.name for holding in holdings if holding.symbol == symbol),
                "Quote unavailable",
            ),
            initials=quote.initials,
            price=quote.price,
            day_pct=quote.day_pct,
            range_pos=0,
            spark=quote.spark,
        )
    watchlist.append(row)
    return row


@router.delete(
    "/{symbol}",
    response_model=WatchRow,
    summary="Remove a symbol from the watchlist",
)
async def delete_watchlist_symbol(symbol: str) -> WatchRow:
    match = next(
        (index for index, row in enumerate(watchlist) if row.symbol.upper() == symbol.upper()),
        None,
    )
    if match is None:
        raise HTTPException(status_code=404, detail="Watchlist symbol was not found")
    return watchlist.pop(match)
