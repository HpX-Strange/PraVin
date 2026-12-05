import json

from httpx import Response
from pydantic import BaseModel
from starlette.testclient import TestClient

from app.schemas import (
    AlertPageData,
    AlertRule,
    AllocationRow,
    BacktestResult,
    ChatMessage,
    Correlation,
    DrawdownPoint,
    Holding,
    MarketSearchResult,
    MonteCarloResult,
    OHLCPoint,
    OptimizeResult,
    Quote,
    RiskMetrics,
    SeriesPoint,
    StressRow,
    Summary,
    Txn,
    WatchRow,
)

PORTFOLIO_ID = "11111111-1111-4111-8111-111111111111"


def assert_schema(
    response: Response,
    schema: type[BaseModel],
    expected_status: int = 200,
    many: bool = False,
) -> None:
    assert response.status_code == expected_status
    payload = response.json()
    if many:
        assert isinstance(payload, list)
        for item in payload:
            schema.model_validate(item)
    else:
        schema.model_validate(payload)


def test_get_summary_returns_summary_schema(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/summary")

    assert_schema(response, Summary)
    assert response.json()["totalValue"] == 1_248_300


def test_get_performance_filters_range(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/performance?range=6M")

    assert_schema(response, SeriesPoint, many=True)
    assert len(response.json()) == 6


def test_get_allocation_returns_allocation_schema(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/allocation")

    assert_schema(response, AllocationRow, many=True)
    assert len(response.json()) == 4


def test_get_holdings_filters_asset_class(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/holdings?assetClass=Gold")

    assert_schema(response, Holding, many=True)
    assert [holding["symbol"] for holding in response.json()] == ["GOLDBEES"]


def test_get_transactions_filters_type(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/transactions?type=Dividend")

    assert_schema(response, Txn, many=True)
    assert all(txn["type"] == "Dividend" for txn in response.json())


def test_create_transaction_validates_and_appends(client: TestClient) -> None:
    invalid = client.post(
        f"/v1/portfolios/{PORTFOLIO_ID}/transactions",
        json={
            "date": "2026-10-31",
            "type": "Buy",
            "symbol": "TESTTXN",
            "qty": 0,
            "price": 100,
            "fees": 1,
        },
    )
    assert invalid.status_code == 422

    payload = {
        "date": "2026-10-31",
        "type": "Buy",
        "symbol": "TESTTXN",
        "qty": 2,
        "price": 100,
        "fees": 1,
    }

    response = client.post(f"/v1/portfolios/{PORTFOLIO_ID}/transactions", json=payload)

    assert_schema(response, Txn, expected_status=201)
    assert response.json()["amount"] == -201
    assert response.json()["symbol"] == "TESTTXN"
    listed = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/transactions?type=Buy")
    assert any(txn["symbol"] == "TESTTXN" for txn in listed.json())


def test_risk_returns_risk_metrics_schema(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/analytics/risk?range=1Y")

    assert_schema(response, RiskMetrics)
    assert response.json()["volatility"] == 14.8


def test_drawdown_filters_range(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/analytics/drawdown?range=3Y")

    assert_schema(response, DrawdownPoint, many=True)
    assert response.json()[4]["drawdownPct"] == -14.6


def test_correlation_returns_correlation_schema(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/analytics/correlation")

    assert_schema(response, Correlation)
    assert response.json()["matrix"][2][3] == 0.81


def test_stress_tests_returns_stress_rows(client: TestClient) -> None:
    response = client.get(f"/v1/portfolios/{PORTFOLIO_ID}/analytics/stress-tests")

    assert_schema(response, StressRow, many=True)
    assert len(response.json()) == 3


def test_optimize_returns_optimize_result(client: TestClient) -> None:
    response = client.post(
        f"/v1/portfolios/{PORTFOLIO_ID}/optimize",
        json={
            "strategy": "Maximum Sharpe",
            "maxWeightPct": 15,
            "lookback": "3 years",
        },
    )

    assert_schema(response, OptimizeResult)
    assert len(response.json()["trades"]) == 4


def test_backtest_returns_backtest_result(client: TestClient) -> None:
    response = client.post(
        f"/v1/portfolios/{PORTFOLIO_ID}/backtest",
        json={
            "strategy": "Maximum Sharpe",
            "rebalance": "Quarterly",
            "startingCapital": 1_000_000,
            "walkForward": True,
        },
    )

    assert_schema(response, BacktestResult)
    assert response.json()["rows"][0]["finalValue"] == 2_675_000


def test_monte_carlo_returns_result(client: TestClient) -> None:
    response = client.post(
        f"/v1/portfolios/{PORTFOLIO_ID}/simulate/monte-carlo",
        json={"horizonYears": 10, "simulations": 1000, "goalAmount": 2_000_000},
    )

    assert_schema(response, MonteCarloResult)
    assert response.json()["percentiles"]["p50"] == 1_860_000


def test_market_quotes_filters_symbols(client: TestClient) -> None:
    response = client.get("/v1/market/quotes?symbols=TCS,ITC")

    assert_schema(response, Quote, many=True)
    assert [quote["symbol"] for quote in response.json()] == ["TCS", "ITC"]


def test_market_search_returns_search_results(client: TestClient) -> None:
    response = client.get("/v1/market/search?q=bank")

    assert_schema(response, MarketSearchResult, many=True)
    assert {row["symbol"] for row in response.json()} == {
        "HDFCBANK",
        "ICICIBANK",
        "SBIN",
    }


def test_market_history_filters_range(client: TestClient) -> None:
    response = client.get("/v1/market/history/TCS?range=1M")

    assert_schema(response, OHLCPoint, many=True)
    assert len(response.json()) == 1


def test_get_watchlist_returns_watch_rows(client: TestClient) -> None:
    response = client.get("/v1/watchlist")

    assert_schema(response, WatchRow, many=True)
    assert len(response.json()) >= 5


def test_add_watchlist_symbol_returns_watch_row(client: TestClient) -> None:
    response = client.post("/v1/watchlist", json={"symbol": "TESTWL"})

    assert_schema(response, WatchRow, expected_status=201)
    assert response.json()["symbol"] == "TESTWL"


def test_delete_watchlist_symbol_returns_deleted_row(client: TestClient) -> None:
    client.post("/v1/watchlist", json={"symbol": "DELETEWL"})

    response = client.delete("/v1/watchlist/DELETEWL")

    assert_schema(response, WatchRow)
    assert response.json()["symbol"] == "DELETEWL"


def test_get_alerts_returns_alert_page(client: TestClient) -> None:
    response = client.get("/v1/alerts")

    assert_schema(response, AlertPageData)
    assert len(response.json()["alerts"]) >= 4


def test_create_alert_returns_alert_rule(client: TestClient) -> None:
    response = client.post(
        "/v1/alerts",
        json={
            "type": "Price",
            "appliesTo": "TCS",
            "triggerWhen": "below ₹3,700",
            "notifyInApp": True,
            "notifyEmail": False,
        },
    )

    assert_schema(response, AlertRule, expected_status=201)
    assert response.json()["status"] == "Watching"


def test_update_alert_returns_alert_rule(client: TestClient) -> None:
    response = client.patch(
        "/v1/alerts/tcs-price",
        json={"enabled": False},
    )

    assert_schema(response, AlertRule)
    assert response.json()["enabled"] is False
    client.patch("/v1/alerts/tcs-price", json={"enabled": True})


def test_delete_alert_returns_deleted_rule(client: TestClient) -> None:
    created = client.post(
        "/v1/alerts",
        json={
            "type": "Price",
            "appliesTo": "DELETE",
            "triggerWhen": "below 1",
            "notifyInApp": True,
            "notifyEmail": False,
        },
    )

    alert_id = created.json()["id"]
    response = client.delete(f"/v1/alerts/{alert_id}")

    assert_schema(response, AlertRule)
    assert response.json()["id"] == alert_id


def test_chat_streams_sample_answer_events(client: TestClient) -> None:
    response = client.post(
        "/v1/ai/chat",
        json={"sessionId": "session-1", "message": "Is my portfolio too concentrated?"},
    )

    assert response.status_code == 200
    assert response.headers["content-type"].startswith("text/event-stream")
    current_event = ""
    event_data: dict[str, list[dict[str, object]]] = {}
    for line in response.text.splitlines():
        if line.startswith("event: "):
            current_event = line[7:]
        elif line.startswith("data: "):
            event_data.setdefault(current_event, []).append(json.loads(line[6:]))

    assert {"step", "token", "sources", "done"} == set(event_data)
    message = ChatMessage.model_validate(
        {
            "role": "assistant",
            "text": "".join(str(item["token"]) for item in event_data["token"]),
            "steps": [str(item["step"]) for item in event_data["step"]],
            "sources": event_data["sources"][0]["sources"],
        }
    )
    assert "Technology is 34%" in message.text


def test_docs_and_openapi_include_all_stub_routes(client: TestClient) -> None:
    docs_response = client.get("/docs")
    openapi_response = client.get("/openapi.json")

    assert docs_response.status_code == 200
    assert "swagger-ui" in docs_response.text
    paths = openapi_response.json()["paths"]
    expected = {
        "/v1/portfolios/{portfolio_id}/summary",
        "/v1/portfolios/{portfolio_id}/performance",
        "/v1/portfolios/{portfolio_id}/allocation",
        "/v1/portfolios/{portfolio_id}/holdings",
        "/v1/portfolios/{portfolio_id}/transactions",
        "/v1/portfolios/{portfolio_id}/analytics/risk",
        "/v1/portfolios/{portfolio_id}/analytics/drawdown",
        "/v1/portfolios/{portfolio_id}/analytics/correlation",
        "/v1/portfolios/{portfolio_id}/analytics/stress-tests",
        "/v1/portfolios/{portfolio_id}/optimize",
        "/v1/portfolios/{portfolio_id}/backtest",
        "/v1/portfolios/{portfolio_id}/simulate/monte-carlo",
        "/v1/market/quotes",
        "/v1/market/search",
        "/v1/market/history/{symbol}",
        "/v1/watchlist",
        "/v1/watchlist/{symbol}",
        "/v1/alerts",
        "/v1/alerts/{alert_id}",
        "/v1/ai/chat",
    }
    assert expected <= paths.keys()
    expected_methods = {
        ("/v1/portfolios/{portfolio_id}/transactions", "get"),
        ("/v1/portfolios/{portfolio_id}/transactions", "post"),
        ("/v1/watchlist", "get"),
        ("/v1/watchlist", "post"),
        ("/v1/watchlist/{symbol}", "delete"),
        ("/v1/alerts", "get"),
        ("/v1/alerts", "post"),
        ("/v1/alerts/{alert_id}", "patch"),
        ("/v1/alerts/{alert_id}", "delete"),
    }
    assert all(method in paths[path] for path, method in expected_methods)
