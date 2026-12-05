from app.schemas.models import (
    AlertRule,
    AlertTrigger,
    AllocationRow,
    BacktestResult,
    BacktestRow,
    BacktestSeries,
    ChatMessage,
    Correlation,
    Delta,
    DrawdownPoint,
    Holding,
    MonteCarloPercentiles,
    MonteCarloResult,
    OHLCPoint,
    Quote,
    RiskMetrics,
    SeriesPoint,
    StressRow,
    Summary,
    TradeSuggestion,
    Txn,
    WatchRow,
)

summary = Summary(
    total_value=1_248_300,
    today_change=Delta(pct=0.68, amount=8_420),
    total_return_pct=18.4,
    xirr_pct=14.2,
    sharpe=1.12,
    benchmark_sharpe=0.84,
    risk_score=6,
    max_drawdown_pct=-14.6,
)

holdings = [
    Holding(
        symbol="RELIANCE",
        name="Reliance Industries",
        initials="RE",
        asset_class="Equity",
        qty=40,
        avg_cost=2_420,
        price=2_935,
        value=117_400,
        weight_pct=9.4,
        pl=20_600,
        pl_pct=21.3,
        day_pct=0.9,
    ),
    Holding(
        symbol="HDFCBANK",
        name="HDFC Bank",
        initials="HD",
        asset_class="Equity",
        qty=60,
        avg_cost=1_775,
        price=1_720,
        value=103_200,
        weight_pct=8.3,
        pl=-3_300,
        pl_pct=-3.1,
        day_pct=0.4,
    ),
    Holding(
        symbol="GOLDBEES",
        name="Gold ETF",
        initials="GO",
        asset_class="Gold",
        qty=1_250,
        avg_cost=73.2,
        price=79.92,
        value=99_900,
        weight_pct=8.0,
        pl=8_400,
        pl_pct=9.2,
        day_pct=0.3,
    ),
    Holding(
        symbol="TCS",
        name="Tata Consultancy",
        initials="TC",
        asset_class="Equity",
        qty=25,
        avg_cost=3_515,
        price=3_860,
        value=96_500,
        weight_pct=7.7,
        pl=8_625,
        pl_pct=9.8,
        day_pct=-0.6,
    ),
    Holding(
        symbol="INFY",
        name="Infosys",
        initials="IN",
        asset_class="Equity",
        qty=50,
        avg_cost=1_658,
        price=1_890,
        value=94_500,
        weight_pct=7.6,
        pl=11_600,
        pl_pct=14.0,
        day_pct=-1.1,
    ),
    Holding(
        symbol="NIFTYBEES",
        name="Nifty 50 ETF",
        initials="NB",
        asset_class="Equity",
        qty=300,
        avg_cost=230,
        price=268,
        value=80_400,
        weight_pct=6.4,
        pl=11_400,
        pl_pct=16.5,
        day_pct=0.7,
    ),
]

transactions = [
    Txn(
        id="txn-2026-10-28-niftybees",
        date="2026-10-28",
        type="Buy",
        symbol="NIFTYBEES",
        qty=20,
        price=268,
        fees=12.4,
        amount=-5_372.4,
    ),
    Txn(
        id="txn-2026-10-21-infy",
        date="2026-10-21",
        type="Dividend",
        symbol="INFY",
        qty=50,
        price=21,
        fees=0,
        amount=1_050,
    ),
    Txn(
        id="txn-2026-10-14-tcs",
        date="2026-10-14",
        type="Sell",
        symbol="TCS",
        qty=5,
        price=3_845,
        fees=46.2,
        amount=19_178.8,
    ),
    Txn(
        id="txn-2026-10-07-reliance",
        date="2026-10-07",
        type="Buy",
        symbol="RELIANCE",
        qty=10,
        price=2_890,
        fees=43.4,
        amount=-28_943.4,
    ),
    Txn(
        id="txn-2026-09-30-goldbees",
        date="2026-09-30",
        type="Buy",
        symbol="GOLDBEES",
        qty=250,
        price=78.4,
        fees=29.4,
        amount=-19_629.4,
    ),
    Txn(
        id="txn-2026-09-18-hdfcbank",
        date="2026-09-18",
        type="Dividend",
        symbol="HDFCBANK",
        qty=60,
        price=19.5,
        fees=0,
        amount=1_170,
    ),
]

performance = [
    SeriesPoint(date="2025-11-30", portfolio=100, benchmark=100),
    SeriesPoint(date="2025-12-30", portfolio=101.3, benchmark=100.6),
    SeriesPoint(date="2026-01-30", portfolio=100.3, benchmark=100.9),
    SeriesPoint(date="2026-02-28", portfolio=104.9, benchmark=102.7),
    SeriesPoint(date="2026-03-30", portfolio=103.9, benchmark=102.1),
    SeriesPoint(date="2026-04-30", portfolio=108.5, benchmark=105.1),
    SeriesPoint(date="2026-05-30", portfolio=107.6, benchmark=104.8),
    SeriesPoint(date="2026-06-30", portfolio=111.5, benchmark=106.8),
    SeriesPoint(date="2026-07-30", portfolio=110.5, benchmark=107.4),
    SeriesPoint(date="2026-08-30", portfolio=114.8, benchmark=109.2),
    SeriesPoint(date="2026-09-30", portfolio=116.1, benchmark=110.4),
    SeriesPoint(date="2026-10-30", portfolio=118.4, benchmark=111.9),
]

allocation = [
    AllocationRow(asset_class="Equity", pct=62, amount=774_500),
    AllocationRow(asset_class="Debt", pct=18, amount=224_700),
    AllocationRow(asset_class="Gold", pct=8, amount=99_900),
    AllocationRow(asset_class="Cash", pct=12, amount=149_200),
]

market_quotes = [
    Quote(
        symbol="NIFTY 50",
        initials="NI",
        price=24_850,
        day_pct=0.5,
        spark=[3, 7, 5, 11, 9, 15, 17],
    ),
    Quote(
        symbol="SENSEX",
        initials="SE",
        price=81_420,
        day_pct=0.4,
        spark=[6, 4, 9, 8, 13, 12, 16],
    ),
    Quote(
        symbol="RELIANCE",
        initials="RE",
        price=2_935,
        day_pct=0.9,
        spark=[5, 3, 9, 7, 11, 10, 15],
    ),
    Quote(
        symbol="TCS",
        initials="TC",
        price=3_860,
        day_pct=-0.6,
        spark=[16, 13, 15, 9, 11, 5, 3],
    ),
    Quote(
        symbol="HDFCBANK",
        initials="HD",
        price=1_720,
        day_pct=0.4,
        spark=[4, 8, 5, 11, 8, 13, 12],
    ),
    Quote(
        symbol="GOLDBEES",
        initials="GO",
        price=79.92,
        day_pct=0.3,
        spark=[6, 7, 6, 9, 10, 9, 11],
    ),
    Quote(
        symbol="INFY",
        initials="IN",
        price=1_890,
        day_pct=-1.1,
        spark=[14, 12, 13, 9, 11, 7, 5],
    ),
    Quote(
        symbol="NIFTYBEES",
        initials="NB",
        price=268,
        day_pct=0.7,
        spark=[4, 5, 6, 7, 8, 9, 10],
    ),
    Quote(
        symbol="ITC",
        initials="IT",
        price=468,
        day_pct=0.8,
        spark=[32, 35, 33, 39, 38, 42, 44],
    ),
    Quote(
        symbol="LT",
        initials="LT",
        price=3_640,
        day_pct=1.2,
        spark=[25, 28, 27, 35, 32, 39, 42],
    ),
    Quote(
        symbol="ICICIBANK",
        initials="IC",
        price=1_310,
        day_pct=-0.3,
        spark=[33, 37, 34, 39, 37, 43, 41],
    ),
    Quote(
        symbol="MARUTI",
        initials="MA",
        price=12_480,
        day_pct=-0.9,
        spark=[41, 38, 40, 35, 37, 32, 34],
    ),
    Quote(
        symbol="SBIN",
        initials="SB",
        price=812,
        day_pct=0.5,
        spark=[22, 26, 24, 31, 29, 36, 39],
    ),
]

risk_metrics = RiskMetrics(
    volatility=14.8,
    sharpe=1.12,
    sortino=1.58,
    beta=0.94,
    max_drawdown=-14.6,
    var95=-1.7,
)

correlation = Correlation(
    labels=["RE", "HD", "TC", "IN", "GO"],
    matrix=[
        [1.00, 0.52, 0.31, 0.29, -0.04],
        [0.52, 1.00, 0.38, 0.35, -0.08],
        [0.31, 0.38, 1.00, 0.81, -0.02],
        [0.29, 0.35, 0.81, 1.00, 0.01],
        [-0.04, -0.08, -0.02, 0.01, 1.00],
    ],
)

stress_tests = [
    StressRow(
        scenario="2008 financial crisis replay",
        portfolio_pct=-31.4,
        benchmark_pct=-52.0,
    ),
    StressRow(
        scenario="COVID crash (Feb to Mar 2020)",
        portfolio_pct=-24.8,
        benchmark_pct=-38.1,
    ),
    StressRow(
        scenario="Interest rates up 2 points",
        portfolio_pct=-6.4,
        benchmark_pct=-4.9,
    ),
]

drawdown = [
    DrawdownPoint(date="2025-11-30", drawdown_pct=0),
    DrawdownPoint(date="2025-12-30", drawdown_pct=-0.4),
    DrawdownPoint(date="2026-01-30", drawdown_pct=-2.1),
    DrawdownPoint(date="2026-02-28", drawdown_pct=-7.9),
    DrawdownPoint(date="2026-03-30", drawdown_pct=-14.6),
    DrawdownPoint(date="2026-04-30", drawdown_pct=-9.4),
    DrawdownPoint(date="2026-05-30", drawdown_pct=-5.2),
    DrawdownPoint(date="2026-06-30", drawdown_pct=-3.3),
    DrawdownPoint(date="2026-07-30", drawdown_pct=-1.0),
    DrawdownPoint(date="2026-08-30", drawdown_pct=-0.4),
    DrawdownPoint(date="2026-09-30", drawdown_pct=-0.2),
]

trades = [
    TradeSuggestion(
        symbol="TCS",
        current_pct=7.7,
        target_pct=5.0,
        side="Sell",
        amount=33_700,
    ),
    TradeSuggestion(
        symbol="INFY",
        current_pct=7.6,
        target_pct=5.0,
        side="Sell",
        amount=32_500,
    ),
    TradeSuggestion(
        symbol="NIFTYBEES",
        current_pct=6.4,
        target_pct=10.0,
        side="Buy",
        amount=44_900,
    ),
    TradeSuggestion(
        symbol="Gold ETF",
        current_pct=8.0,
        target_pct=12.0,
        side="Buy",
        amount=49_900,
    ),
]

optimization_result = {
    "frontier": {
        "curve_path": "M60 220C100 130 180 80 300 62S470 44 520 42",
        "max_sharpe": {"x": 300, "y": 62},
        "current": {"x": 330, "y": 150},
    },
    "trades": trades,
}

backtest_result = BacktestResult(
    series=[
        BacktestSeries(
            label="Maximum Sharpe",
            values=[
                1_000_000,
                1_080_000,
                1_180_000,
                1_520_000,
                1_420_000,
                1_930_000,
                2_280_000,
                2_675_000,
            ],
            color="var(--brand)",
            stroke_width=2.5,
        ),
        BacktestSeries(
            label="Equal weight",
            values=[
                1_000_000,
                1_050_000,
                1_120_000,
                1_440_000,
                1_290_000,
                1_780_000,
                2_050_000,
                2_412_000,
            ],
            color="var(--sky)",
            stroke_width=2,
        ),
        BacktestSeries(
            label="Nifty 50",
            values=[
                1_000_000,
                1_060_000,
                870_000,
                1_120_000,
                1_160_000,
                1_500_000,
                1_780_000,
                2_197_000,
            ],
            color="var(--benchmark)",
            dash_style="dashed",
            stroke_width=2,
        ),
    ],
    rows=[
        BacktestRow(
            strategy="Maximum Sharpe",
            cagr=15.1,
            volatility=9.8,
            sharpe=0.93,
            max_drawdown=-17.8,
            final_value=2_675_000,
        ),
        BacktestRow(
            strategy="Hierarchical risk parity",
            cagr=12.8,
            volatility=8.9,
            sharpe=0.76,
            max_drawdown=-14.1,
            final_value=2_323_000,
        ),
        BacktestRow(
            strategy="Equal weight",
            cagr=13.4,
            volatility=10.6,
            sharpe=0.7,
            max_drawdown=-19.4,
            final_value=2_412_000,
        ),
        BacktestRow(
            strategy="Nifty 50",
            cagr=11.9,
            volatility=16.2,
            sharpe=0.36,
            max_drawdown=-38.1,
            final_value=2_197_000,
        ),
    ],
)

watchlist = [
    WatchRow(
        symbol="ITC",
        name="ITC Ltd",
        initials="IT",
        price=468,
        day_pct=0.8,
        range_pos=62,
        spark=[32, 35, 33, 39, 38, 42, 44],
    ),
    WatchRow(
        symbol="LT",
        name="Larsen and Toubro",
        initials="LT",
        price=3_640,
        day_pct=1.2,
        range_pos=74,
        spark=[25, 28, 27, 35, 32, 39, 42],
        alert="Below ₹3,500",
    ),
    WatchRow(
        symbol="ICICIBANK",
        name="ICICI Bank",
        initials="IC",
        price=1_310,
        day_pct=-0.3,
        range_pos=55,
        spark=[33, 37, 34, 39, 37, 43, 41],
    ),
    WatchRow(
        symbol="MARUTI",
        name="Maruti Suzuki",
        initials="MA",
        price=12_480,
        day_pct=-0.9,
        range_pos=38,
        spark=[41, 38, 40, 35, 37, 32, 34],
    ),
    WatchRow(
        symbol="SBIN",
        name="State Bank of India",
        initials="SB",
        price=812,
        day_pct=0.5,
        range_pos=81,
        spark=[22, 26, 24, 31, 29, 36, 39],
        alert="Above ₹850",
    ),
]

alerts = [
    AlertRule(
        id="technology-concentration",
        title="Technology weight above 25%",
        description="Concentration check, in-app and email",
        status="Triggered",
        detail="34%",
        enabled=True,
    ),
    AlertRule(
        id="tcs-price",
        title="TCS price below ₹3,700",
        description="Price alert, in-app",
        status="Watching",
        enabled=True,
    ),
    AlertRule(
        id="portfolio-drawdown",
        title="Portfolio drawdown worse than −15%",
        description="Risk limit, email",
        status="Watching",
        enabled=True,
    ),
    AlertRule(
        id="rebalance-drift",
        title="Any holding drifts 5 points from target",
        description="Rebalance reminder, in-app",
        status="Watching",
        enabled=True,
    ),
]

alert_triggers = [
    AlertTrigger(
        id="technology-trigger",
        date="31 Oct",
        message="Technology reached 34% of equity, above your 25% cap.",
    ),
    AlertTrigger(
        id="hdfcbank-trigger",
        date="12 Oct",
        message="HDFCBANK fell below ₹1,750.",
    ),
]

chat_answer = ChatMessage(
    role="assistant",
    text=(
        "Somewhat, yes. Technology is 34% of your equity, above the 25% cap you set. "
        "TCS and INFY also move together (correlation 0.81), so holding both adds little "
        "diversification.\n\nTrimming about ₹66,200 across the two would bring you close "
        "to your cap. The Optimizer has a trade list ready."
    ),
    sources=["sector weights", "correlation matrix", "optimizer rebalance"],
    steps=[
        "Read your holdings",
        "Computed sector weights",
        "Computed the correlation matrix",
        "The language model wrote the summary from those results",
    ],
)

monte_carlo_result = MonteCarloResult(
    percentiles=MonteCarloPercentiles(
        p10=1_420_000,
        p50=1_860_000,
        p90=2_510_000,
    ),
    probability_of_goal=0.72,
    paths=[
        [1_000_000, 1_120_000, 1_260_000, 1_420_000],
        [1_000_000, 1_250_000, 1_540_000, 1_860_000],
        [1_000_000, 1_400_000, 1_900_000, 2_510_000],
    ],
)

history = [
    OHLCPoint(
        date=point.date,
        open=point.portfolio,
        high=point.portfolio + 1,
        low=point.portfolio - 1,
        close=point.portfolio,
    )
    for point in performance
]
