from datetime import date, timedelta
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query, status

from app.mocks import (
    allocation,
    backtest_result,
    correlation,
    drawdown,
    holdings,
    monte_carlo_result,
    optimization_result,
    performance,
    risk_metrics,
    stress_tests,
    summary,
    transactions,
)
from app.schemas import (
    AllocationRow,
    BacktestRequest,
    BacktestResult,
    Correlation,
    DrawdownPoint,
    Holding,
    MonteCarloRequest,
    MonteCarloResult,
    OptimizeRequest,
    OptimizeResult,
    RiskMetrics,
    SeriesPoint,
    StressRow,
    Summary,
    TransactionCreate,
    Txn,
)

router = APIRouter(prefix="/v1/portfolios", tags=["portfolios"])
PerformanceRange = Literal["1M", "6M", "1Y", "5Y"]
RiskRange = Literal["1Y", "3Y", "5Y"]
AssetClassFilter = Literal["All", "Equity", "Debt", "Gold", "Cash"]
TransactionTypeFilter = Literal["All", "Buy", "Sell", "Dividend"]


@router.get("/{portfolio_id}/summary", response_model=Summary, summary="Get portfolio summary")
async def get_summary(portfolio_id: str) -> Summary:
    return summary


@router.get(
    "/{portfolio_id}/performance",
    response_model=list[SeriesPoint],
    summary="Get portfolio performance series",
)
async def get_performance(
    portfolio_id: str,
    range_key: Annotated[PerformanceRange, Query(alias="range")] = "1Y",
    benchmark: str = "NIFTY50",
) -> list[SeriesPoint]:
    del portfolio_id, benchmark
    counts: dict[PerformanceRange, int] = {"1M": 1, "6M": 6, "1Y": 12, "5Y": 12}
    return performance[-counts[range_key] :]


@router.get(
    "/{portfolio_id}/allocation",
    response_model=list[AllocationRow],
    summary="Get portfolio allocation",
)
async def get_allocation(portfolio_id: str) -> list[AllocationRow]:
    del portfolio_id
    return allocation


@router.get(
    "/{portfolio_id}/holdings",
    response_model=list[Holding],
    summary="List portfolio holdings",
)
async def get_holdings(
    portfolio_id: str,
    asset_class: Annotated[AssetClassFilter | None, Query(alias="assetClass")] = None,
) -> list[Holding]:
    del portfolio_id
    if asset_class is None or asset_class == "All":
        return holdings
    return [holding for holding in holdings if holding.asset_class == asset_class]


@router.get(
    "/{portfolio_id}/transactions",
    response_model=list[Txn],
    summary="List portfolio transactions",
)
async def get_transactions(
    portfolio_id: str,
    transaction_type: Annotated[
        TransactionTypeFilter | None,
        Query(alias="type"),
    ] = None,
    period: Literal["90d", "year"] = "year",
    cursor: str | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 100,
) -> list[Txn]:
    del portfolio_id
    filtered = sorted(transactions, key=lambda txn: txn.date, reverse=True)

    if transaction_type is not None and transaction_type != "All":
        filtered = [txn for txn in filtered if txn.transaction_type == transaction_type]

    if period == "year":
        filtered = [
            txn for txn in filtered if date.fromisoformat(txn.date).year == date.today().year
        ]
    elif filtered:
        cutoff = date.today() - timedelta(days=90)
        filtered = [txn for txn in filtered if date.fromisoformat(txn.date) >= cutoff]

    if cursor:
        cursor_index = next(
            (index for index, txn in enumerate(filtered) if txn.id == cursor),
            None,
        )
        if cursor_index is None:
            raise HTTPException(status_code=422, detail="Unknown transaction cursor")
        filtered = filtered[cursor_index + 1 :]

    return filtered[:limit]


@router.post(
    "/{portfolio_id}/transactions",
    response_model=Txn,
    status_code=status.HTTP_201_CREATED,
    summary="Create a portfolio transaction",
)
async def create_transaction(portfolio_id: str, payload: TransactionCreate) -> Txn:
    del portfolio_id
    gross = payload.qty * payload.price
    amount = -(gross + payload.fees) if payload.transaction_type == "Buy" else gross - payload.fees
    transaction = Txn(
        id=f"txn-{uuid4().hex}",
        date=payload.date.isoformat(),
        type=payload.transaction_type,
        symbol=payload.symbol.upper(),
        qty=payload.qty,
        price=payload.price,
        fees=payload.fees,
        amount=amount,
    )
    transactions.append(transaction)
    return transaction


@router.get(
    "/{portfolio_id}/analytics/risk",
    response_model=RiskMetrics,
    summary="Get portfolio risk metrics",
)
async def get_risk_metrics(
    portfolio_id: str,
    range_key: Annotated[RiskRange, Query(alias="range")] = "1Y",
) -> RiskMetrics:
    del portfolio_id, range_key
    return risk_metrics


@router.get(
    "/{portfolio_id}/analytics/drawdown",
    response_model=list[DrawdownPoint],
    summary="Get portfolio drawdown series",
)
async def get_drawdown(
    portfolio_id: str,
    range_key: Annotated[RiskRange, Query(alias="range")] = "1Y",
) -> list[DrawdownPoint]:
    del portfolio_id
    counts: dict[RiskRange, int] = {"1Y": 11, "3Y": 11, "5Y": 11}
    return drawdown[-counts[range_key] :]


@router.get(
    "/{portfolio_id}/analytics/correlation",
    response_model=Correlation,
    summary="Get holding correlations",
)
async def get_correlation(portfolio_id: str) -> Correlation:
    del portfolio_id
    return correlation


@router.get(
    "/{portfolio_id}/analytics/stress-tests",
    response_model=list[StressRow],
    summary="Get portfolio stress tests",
)
async def get_stress_tests(portfolio_id: str) -> list[StressRow]:
    del portfolio_id
    return stress_tests


@router.post(
    "/{portfolio_id}/optimize",
    response_model=OptimizeResult,
    summary="Optimize portfolio allocation",
)
async def optimize_portfolio(
    portfolio_id: str,
    payload: OptimizeRequest,
) -> OptimizeResult:
    del portfolio_id, payload
    return OptimizeResult.model_validate(optimization_result)


@router.post(
    "/{portfolio_id}/backtest",
    response_model=BacktestResult,
    summary="Run portfolio backtest",
)
async def run_backtest(portfolio_id: str, payload: BacktestRequest) -> BacktestResult:
    del portfolio_id, payload
    return backtest_result


@router.post(
    "/{portfolio_id}/simulate/monte-carlo",
    response_model=MonteCarloResult,
    summary="Simulate portfolio outcomes",
)
async def simulate_monte_carlo(
    portfolio_id: str,
    payload: MonteCarloRequest,
) -> MonteCarloResult:
    del portfolio_id, payload
    return monte_carlo_result
