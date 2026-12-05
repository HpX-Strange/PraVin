from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


def to_camel(value: str) -> str:
    first, *rest = value.split("_")
    return first + "".join(part.capitalize() for part in rest)


class APIModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Delta(APIModel):
    pct: float
    amount: float | None = None


class Summary(APIModel):
    total_value: float
    today_change: Delta
    total_return_pct: float
    xirr_pct: float
    sharpe: float
    benchmark_sharpe: float
    risk_score: int = Field(ge=1, le=10)
    max_drawdown_pct: float


class Holding(APIModel):
    symbol: str
    name: str
    initials: str
    asset_class: Literal["Equity", "Debt", "Gold", "Cash"]
    qty: float
    avg_cost: float
    price: float
    value: float
    weight_pct: float
    pl: float
    pl_pct: float
    day_pct: float


HoldingAssetClass = Literal["All", "Equity", "Debt", "Gold", "Cash"]
TransactionType = Literal["All", "Buy", "Sell", "Dividend"]
TransactionPeriod = Literal["90d", "year"]


class Txn(APIModel):
    id: str
    date: str
    transaction_type: Literal["Buy", "Sell", "Dividend"] = Field(alias="type")
    symbol: str
    qty: float
    price: float
    fees: float
    amount: float


class TransactionCreate(APIModel):
    date: date
    transaction_type: Literal["Buy", "Sell", "Dividend"] = Field(alias="type")
    symbol: str = Field(min_length=1, max_length=20, pattern=r"^[A-Za-z0-9&.-]+$")
    qty: float = Field(gt=0)
    price: float = Field(gt=0)
    fees: float = Field(ge=0)


class TransactionFilter(APIModel):
    transaction_type: TransactionType = Field(alias="type")
    period: TransactionPeriod


class SeriesPoint(APIModel):
    date: str
    portfolio: float
    benchmark: float


class AllocationRow(APIModel):
    asset_class: str
    pct: float
    amount: float


class Quote(APIModel):
    symbol: str
    initials: str
    price: float
    day_pct: float
    spark: list[float]


class RiskMetrics(APIModel):
    volatility: float
    sharpe: float
    sortino: float
    beta: float
    max_drawdown: float
    var95: float


class Correlation(APIModel):
    labels: list[str]
    matrix: list[list[float]]


class StressRow(APIModel):
    scenario: str
    portfolio_pct: float
    benchmark_pct: float


class TradeSuggestion(APIModel):
    symbol: str
    current_pct: float
    target_pct: float
    side: Literal["Buy", "Sell"]
    amount: float


class FrontierCoordinate(APIModel):
    x: float
    y: float


class EfficientFrontier(APIModel):
    curve_path: str
    max_sharpe: FrontierCoordinate
    current: FrontierCoordinate


OptimizationStrategy = Literal[
    "Maximum Sharpe",
    "Minimum volatility",
    "Hierarchical risk parity",
]
OptimizationLookback = Literal["1 year", "3 years", "5 years"]


class OptimizeRequest(APIModel):
    strategy: OptimizationStrategy
    max_weight_pct: float = Field(ge=5, le=40)
    lookback: OptimizationLookback


class OptimizeResult(APIModel):
    frontier: EfficientFrontier
    trades: list[TradeSuggestion]


class BacktestRow(APIModel):
    strategy: str
    cagr: float
    volatility: float
    sharpe: float
    max_drawdown: float
    final_value: float


class BacktestSeries(APIModel):
    label: str
    values: list[float]
    color: str
    dash_style: Literal["solid", "dashed"] | None = None
    stroke_width: float | None = None


BacktestStrategy = Literal[
    "Maximum Sharpe",
    "Hierarchical risk parity",
    "Equal weight",
]
RebalanceFrequency = Literal["Quarterly", "Monthly", "Yearly"]


class BacktestRequest(APIModel):
    strategy: BacktestStrategy
    rebalance: RebalanceFrequency
    starting_capital: float = Field(gt=0)
    walk_forward: bool


class BacktestResult(APIModel):
    series: list[BacktestSeries]
    rows: list[BacktestRow]


class WatchRow(Quote):
    name: str
    range_pos: float
    alert: str | None = None


AlertStatus = Literal["Triggered", "Watching"]


class AlertRule(APIModel):
    id: str
    title: str
    description: str
    status: AlertStatus
    detail: str | None = None
    enabled: bool


class AlertTrigger(APIModel):
    id: str
    date: str
    message: str


class AlertPageData(APIModel):
    alerts: list[AlertRule]
    recent_triggers: list[AlertTrigger]


AlertType = Literal["Price", "Concentration", "Drawdown", "Rebalance drift"]


class NewAlertInput(APIModel):
    alert_type: AlertType = Field(alias="type")
    applies_to: str
    trigger_when: str
    notify_in_app: bool
    notify_email: bool


class AlertEnabledUpdate(APIModel):
    enabled: bool


class ChatMessage(APIModel):
    role: Literal["user", "assistant"]
    text: str
    sources: list[str] | None = None
    steps: list[str] | None = None


class ChatRequest(APIModel):
    session_id: str
    message: str = Field(min_length=1)


class ChatStepEvent(APIModel):
    step: str


class ChatTokenEvent(APIModel):
    token: str


class ChatSourcesEvent(APIModel):
    sources: list[str]


class ChatDoneEvent(APIModel):
    session_id: str


class DrawdownPoint(APIModel):
    date: str
    drawdown_pct: float


class MonteCarloPercentiles(APIModel):
    p10: float
    p50: float
    p90: float


class MonteCarloRequest(APIModel):
    horizon_years: int = Field(ge=1, le=50)
    simulations: int = Field(ge=1, le=100_000)
    goal_amount: float = Field(gt=0)


class MonteCarloResult(APIModel):
    percentiles: MonteCarloPercentiles
    probability_of_goal: float = Field(ge=0, le=1)
    paths: list[list[float]] | None = None


class MarketSearchResult(APIModel):
    symbol: str
    name: str
    initials: str


class OHLCPoint(APIModel):
    date: str
    open: float
    high: float
    low: float
    close: float


class WatchlistCreate(APIModel):
    symbol: str = Field(min_length=1, max_length=20, pattern=r"^[A-Za-z0-9&.-]+$")
