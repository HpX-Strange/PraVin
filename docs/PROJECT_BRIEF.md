# Folio: AI-Powered Investment Portfolio Manager. Full Project Brief

Version date: 28 Nov 2026. Purpose: a complete hand-off document. Paste it into a new chat (or keep it in `docs/PROJECT_BRIEF.md`) so any assistant can continue the project with the same context.

---

## 0. How to use this brief in a new chat

Paste this at the start of the new chat, then attach this file:

```text
I am building "Folio", an AI-powered investment portfolio manager (React, Node, FastAPI, Python, all free-tier). The attached PROJECT_BRIEF.md has the full context: goals, decisions, architecture, features, API contracts, data model, roadmap and book-chapter plan. Read it fully before answering. Treat Section 4 (decisions) and Section 10 (API contracts) as fixed unless I say otherwise. Current task: <write the task here>.
```

Working agreement with the assistant:
- Be direct and honest. Prefer depth over softened answers.
- Explain code block by block right after writing it.
- Ask at most one question at a time, and only when it blocks progress.
- Free-tier limits and library versions change. Verify them before relying on them.
- Never invent packages, endpoints or numbers. Say "I'm not sure" instead.

---

## 1. Project summary

Folio is a web application that helps an individual investor track, analyze, optimize and understand an investment portfolio. It has three layers:
1. **Portfolio tracking:** transactions in, holdings and returns out (derived, never hand-edited).
2. **Quantitative analysis:** risk metrics, diversification, stress tests, optimization (efficient frontier, HRP), Monte Carlo and backtesting.
3. **AI layer:** a chat assistant, news sentiment and document Q&A, where **tools compute every number and the language model only explains**.

The project has two deliverables:
- A working, deployed web app built with **zero paid services**.
- A **book chapter** (target: a Scopus-indexed book series or proceedings) describing the architecture, methods and evaluation.

Primary market: **India** (₹, NSE/BSE, Nifty 50 benchmark). US markets are a later option.

---

## 2. Goals and constraints

**Goals**
- A complete, credible portfolio manager with real analytics, not a toy dashboard.
- Every metric correct and tested against a reference.
- A research contribution strong enough for a book chapter (Section 19).

**Constraints**
- **No money.** Only free tiers and open-source tools.
- Small team (one developer plus AI coding assistants). VS Code with GitHub Copilot agent mode for the frontend build.
- Free market data is rate-limited and legally gray in places, so the system is **cache-first** (Section 12).
- Educational tool, not investment advice. If it were ever offered to the public in India, SEBI investment-adviser rules would apply, so it stays a research/educational product.

**Non-goals (for now)**
- Placing real trades or connecting to broker accounts.
- Price prediction as a headline feature (ML price forecasting is weak in practice).
- Real-time tick data, options, futures, crypto.
- Multi-tenant billing, social features, mobile apps.

---

## 3. Current status

**Done**
- Full architecture and feature plan (this brief).
- Frontend visual design: a design canvas with 9 screens (Dashboard, Holdings, Transactions, Analytics, Optimizer, Backtest, Watchlist, Alerts, AI assistant). Style: light theme, indigo brand, sample data in ₹.
- Screenshots exported to `docs/design/` (`<Screen>@1x.png`).
- `docs/DESIGN_SPEC.md` written: tokens, shared components, per-screen specs, TypeScript data contracts, hooks, build order, done checklist.
- Repo scaffolded: `folio/` root, `web/` created with Vite + React + TypeScript. Installed: `react-router-dom`, `@tanstack/react-query`, `recharts`.
- Copilot workflow defined: `.github/copilot-instructions.md`, one prompt per screen, ten prompts total (shell, 9 screens, states, responsive).

**In progress**
- Building the frontend with Copilot agent mode against mock data (hooks in `web/src/api/` return mock data).

**Next**
- Backend: FastAPI engine first (it returns the same shapes as `types.ts`), then the Node gateway.

---

## 4. Decision log (treat as fixed unless changed explicitly)

| # | Decision | Reason |
|---|---|---|
| D1 | Frontend is built first against mock data, behind TanStack Query hooks. | Lets the UI be finished and reviewed before the backend exists. Swapping to real APIs changes only `web/src/api/`. |
| D2 | **Holdings are derived from the transaction ledger.** No editable position state. | Single source of truth, correct P&L, easy audit. |
| D3 | FastAPI is the core (quant and AI). Node is a **thin gateway** (auth, WebSocket fan-out, rate limiting, caching, proxy). If time runs short, drop Node and let FastAPI do both. | Two backends only make sense with a clear split. |
| D4 | **Cache-first market data.** Nightly jobs store EOD prices in Postgres; live quotes live in Redis with short TTLs. One upstream call serves all users. | Free API limits are tiny. |
| D5 | **The LLM never computes numbers.** It calls tools (analytics endpoints) and narrates the results. | Prevents hallucinated numbers, and gives the chapter a measurable property (numeric faithfulness). |
| D6 | AI is positioned as risk, optimization and explanation, **not price prediction.** | Honest and defensible. |
| D7 | LLM access goes through a provider-agnostic `LLMClient` with fallback (Gemini, then Groq, then local Ollama). | Free quotas change often. |
| D8 | Color rule in the UI: **green and red mean profit and loss only.** Brand is indigo. Deltas always have an arrow or sign. Buy/Sell use neutral chips. | Clarity and accessibility. |
| D9 | Company logos are not used (trademarks). Initials in circles instead. | Legal and reliability. |
| D10 | India first: ₹ formatting (en-IN grouping), Nifty 50 benchmark, NSE/BSE symbols (`.NS`, `.BO`). | Primary audience. |
| D11 | Light theme only for now. Tokens are CSS variables so dark mode can be added later. | Scope control. |
| D12 | No drag-and-drop widget dashboard in v1. | High cost, low academic value. |
| D13 | Frontend talks **only to the gateway** (or directly to FastAPI if Node is dropped). Never to data vendors. | Keeps API keys server-side. |
| D14 | Disclaimers on every page: "Educational tool, not investment advice." | Compliance and honesty. |

---

## 5. Users and scope

**Primary user:** a retail investor with a small multi-asset portfolio (stocks, ETFs, gold ETF, debt, cash) who wants to understand risk and make better allocation decisions.

**Secondary user:** reviewers and readers of the book chapter, who need to see the methods and results clearly.

**Markets and instruments (v1):** NSE/BSE equities and ETFs, gold ETF, mutual fund NAVs (AMFI publishes daily NAVs), cash. US equities optional later.

---

## 6. Feature catalogue

Priority: **MVP** (must ship), **P2** (second phase), **Later**.

### F1. Accounts and portfolios (MVP)
- Register, login, logout, refresh (JWT in an httpOnly cookie).
- Multiple portfolios per user (for example "Long-term growth"), a portfolio switcher in the UI.
- Settings: base currency (₹), benchmark (Nifty 50), risk-free rate (default 6%, configurable).

### F2. Transactions and holdings (MVP)
- Add Buy, Sell and Dividend entries (type, symbol, date, quantity, price, fees).
- CSV import from broker statements, with a column-mapping step and a validation report.
- Holdings derived by replaying the ledger: quantity, average cost (FIFO or average, configurable, default average), value, weight, unrealized P&L, day change.
- Realized P&L, dividends received, fees paid.
- Corrections are made by adding correcting entries, not by editing history (an edit/delete with an audit log is P2).

### F3. Performance (MVP)
- Portfolio value over time against a benchmark (1M, 6M, 1Y, 5Y).
- Total return, XIRR (money-weighted), time-weighted return.
- Allocation by asset class (P2: sector, geography).

### F4. Risk analytics (MVP)
- Volatility, Sharpe, Sortino, beta, max drawdown, VaR 95% (and CVaR).
- Drawdown chart, correlation matrix (heatmap).
- Stress tests: historical scenario replays (2008, COVID crash) and a rate-shock scenario.
- Risk score 1 to 10 (a documented function of volatility, drawdown and concentration).
- Concentration check against user-set limits (for example sector cap 25%).

### F5. Optimization and rebalancing (MVP for Max Sharpe; P2 for the rest)
- Strategies: Maximum Sharpe, Minimum volatility, Hierarchical Risk Parity (HRP). P2: Black-Litterman, risk parity.
- Constraints: max weight per holding (5 to 40%), long-only, lookback window.
- Efficient frontier plot with the current and optimal portfolios.
- Rebalance engine: target weights to a trade list (buy/sell amounts) with drift bands. CSV export.

### F6. Simulation and backtesting (P2)
- Backtest strategies with quarterly/monthly/yearly rebalancing, walk-forward validation, transaction-cost parameter.
- Results table: CAGR, volatility, Sharpe, max drawdown, final value vs benchmark.
- Monte Carlo goal planner ("will I reach ₹X by year Y?").

### F7. Watchlist and alerts (MVP for watchlist; P2 for alerts engine)
- Watchlist with price, day change, 52-week range, 1M sparkline.
- Alert types: price above/below, concentration limit, drawdown limit, rebalance drift. Channels: in-app (MVP), email (P2).
- A scheduled job evaluates alerts and writes triggers.

### F8. AI assistant (MVP chat; P2 for RAG and sentiment)
- Chat with tool calling over the user's own data ("Is my portfolio too concentrated in tech?").
- Each answer shows its sources and the steps the tools took.
- News sentiment per holding (FinBERT).
- Document Q&A (RAG) over company filings with citations.
- "Why did my portfolio change this week?" attribution explainer.
- Anomaly and concentration flags in plain language.

### F9. Reports and polish (Later)
- PDF portfolio report, dark theme, goal planning, tax-lot reporting.

---

## 7. System architecture

```
Browser: React SPA (Vercel)
   |  HTTPS (REST + SSE + WebSocket)
   v
Node gateway (Render)  -- auth, rate limit, response cache, WS fan-out
   |  internal HTTP with service token + user id header
   v
FastAPI engine (Render) -- quant, optimization, backtest, AI agent
   |            |             |
   v            v             v
Postgres+     Market data    LLM providers
pgvector      APIs           (Gemini / Groq / Ollama)
(Supabase)    (Finnhub,
Redis         Twelve Data,
(Upstash)     yfinance, ...)

GitHub Actions (cron): nightly EOD ingestion, news and sentiment refresh,
alert evaluation, keep-alive ping.
```

**Responsibilities**
- **React SPA:** UI only. Data via TanStack Query hooks. Never holds vendor API keys.
- **Node gateway:** verifies the JWT, rate-limits, caches GET responses in Redis, maintains **one** upstream WebSocket to the live-quote provider and fans out to all connected browsers, proxies `/analytics`, `/optimize`, `/backtest`, `/ai` to the engine.
- **FastAPI engine:** all calculations and AI. Stateless. Reads Postgres and Redis. Calls vendors through a single `market_data` module that handles provider fallback and caching.
- **Postgres (Supabase):** users, portfolios, transactions, instruments, EOD prices, analytics cache, news, embeddings, chat history, audit log.
- **Redis (Upstash):** live-quote cache, session data, rate-limit counters, short-lived analytics cache.

**Request flow example (risk page):** browser calls `GET /v1/portfolios/42/analytics/risk?range=1Y`, the gateway checks Redis, then calls the engine, which loads transactions and EOD prices from Postgres, computes the metrics and returns JSON. The gateway caches the result for a few minutes.

---

## 8. Tech stack (all free)

| Layer | Choice |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind, React Router, TanStack Query, Recharts (or hand-built SVG) |
| Gateway | Node, Fastify or Express, `ws`, `ioredis`, Zod, `jsonwebtoken` |
| Engine | Python, FastAPI, Pydantic v2, pandas, NumPy, SciPy, SQLAlchemy or `asyncpg` |
| Quant libraries | PyPortfolioOpt, Riskfolio-Lib, QuantStats, vectorbt or backtesting.py, `arch` (GARCH) |
| AI | Gemini and Groq free tiers, Ollama locally, FinBERT (Hugging Face transformers), sentence-transformers |
| Database | Postgres with pgvector (Supabase), Redis (Upstash) |
| Hosting | Vercel (frontend), Render (gateway, engine), GitHub Actions (cron and CI) |
| Dev tools | Docker Compose, pytest, Vitest, ESLint, Ruff, pre-commit, Sentry free tier |

**Free-tier facts (checked by web search in Nov 2026, re-verify before relying):**
- Alpha Vantage: about 25 requests/day, delayed data, non-commercial use.
- Finnhub: about 60 calls/min, free WebSocket streaming.
- Twelve Data: about 800 calls/day and 8/min.
- yfinance: unofficial scraper, can be rate-limited or blocked, and its terms are a gray area. It is the practical source for NSE/BSE history.
- Supabase free: about 500 MB Postgres. Vercel free: about 100 GB bandwidth.
- Render free web services sleep when idle, so cold starts take several seconds.
- Groq free: roughly 30 requests/min and about 1K/day per model. Gemini free tier exists with its own limits. Google's free tier may use inputs for training outside some regions, so **never send user identity or raw named holdings to an LLM** (send anonymized, aggregated numbers).

---

## 9. Frontend summary (details are in `docs/DESIGN_SPEC.md`)

**Navigation (sidebar, in order):** Dashboard `/`, Holdings `/holdings`, Transactions `/transactions`, Analytics `/analytics`, Optimizer `/optimizer`, Backtest `/backtest`, Watchlist `/watchlist`, Alerts `/alerts`, AI assistant `/assistant`.

**Design system (key tokens):** page `#F6F7F9`, card `#FFFFFF`, border `#E3E6EB`, ink `#0F172A`, muted `#5B6472`, brand indigo `#3D4DB7`, brand tint `#E8EEFF`, gain `#0F766E`, loss `#B42318`, sky `#38A3D1`, amber `#D69E2E`. Inter font, tabular numbers, 12px card radius, no shadows, 44px touch targets.

**Screens in one line each**
- Dashboard: 4 KPI cards, performance vs Nifty chart with tooltip, allocation donut, market-watch strip with sparklines, top holdings with weight bars, AI card.
- Holdings: filterable table with qty, avg cost, price, value, weight, P&L, day.
- Transactions: summary tiles, type and period filters, ledger table, add-transaction modal.
- Analytics: six risk tiles, drawdown chart, correlation heatmap, stress tests.
- Optimizer: strategy and constraint controls, efficient frontier, suggested trades.
- Backtest: setup, multi-line growth chart, out-of-sample results table.
- Watchlist: table with 52-week range bar and sparkline, alert button.
- Alerts: active alerts with toggles, new-alert form, recent triggers.
- AI assistant: chat with sources, suggested prompts, "how this answer was made" panel.

**Frontend repo layout (`web/src/`):** `app/`, `components/ui/`, `components/charts/`, `features/<screen>/`, `api/` (hooks and `types.ts`), `mocks/`, `lib/format.ts`, `styles/tokens.css`.

**Build workflow:** Copilot agent mode, one screen per prompt with the screenshot attached, `npm run build` after each, commit after each, `docs/PROGRESS.md` updated.

---

## 10. API contracts (canonical, supersedes earlier endpoint sketches)

**Conventions**
- Base path `/v1`. JSON. ISO 8601 dates (`2026-10-30`). Money as numbers in ₹. Percentages as plain numbers (18.4 means 18.4%).
- Errors: `{"error":{"code":"VALIDATION_ERROR","message":"...","details":{...}}}` with proper HTTP status.
- Lists: cursor pagination (`?cursor=&limit=`) where lists can grow (transactions).
- Auth: browser to gateway uses an httpOnly cookie JWT. Gateway to engine uses an internal service token plus `X-User-Id`. The engine never trusts the browser directly.
- Every endpoint is versioned and has Pydantic models. FastAPI's auto-docs (`/docs`) are part of the deliverable.

### 10.1 Hook to endpoint map (frontend contract)

| Hook | Method and path | Returns |
|---|---|---|
| `useSummary` | `GET /v1/portfolios/{id}/summary` | `Summary` |
| `usePerformance` | `GET /v1/portfolios/{id}/performance?range=1M|6M|1Y|5Y&benchmark=NIFTY50` | `SeriesPoint[]` |
| `useAllocation` | `GET /v1/portfolios/{id}/allocation` | `AllocationRow[]` |
| `useHoldings` | `GET /v1/portfolios/{id}/holdings?assetClass=` | `Holding[]` |
| `useTransactions` | `GET /v1/portfolios/{id}/transactions?type=&period=&cursor=` | `Txn[]` |
| (create) | `POST /v1/portfolios/{id}/transactions` | `Txn` |
| (import) | `POST /v1/portfolios/{id}/transactions/import` (CSV) | import report |
| `useRiskMetrics` | `GET /v1/portfolios/{id}/analytics/risk?range=` | `RiskMetrics` |
| (drawdown chart) | `GET /v1/portfolios/{id}/analytics/drawdown?range=` | `DrawdownPoint[]` |
| `useCorrelation` | `GET /v1/portfolios/{id}/analytics/correlation` | `Correlation` |
| `useStressTests` | `GET /v1/portfolios/{id}/analytics/stress-tests` | `StressRow[]` |
| `useOptimize` | `POST /v1/portfolios/{id}/optimize` | `OptimizeResult` |
| `useBacktest` | `POST /v1/portfolios/{id}/backtest` | `BacktestResult` |
| (Monte Carlo) | `POST /v1/portfolios/{id}/simulate/monte-carlo` | `MonteCarloResult` |
| `useMarketWatch` | `GET /v1/market/quotes?symbols=A,B,C` | `Quote[]` |
| (search) | `GET /v1/market/search?q=` | symbol list |
| (history) | `GET /v1/market/history/{symbol}?range=&interval=` | OHLC series |
| `useWatchlist` | `GET /v1/watchlist`, `POST /v1/watchlist`, `DELETE /v1/watchlist/{symbol}` | `WatchRow[]` |
| `useAlerts` | `GET/POST /v1/alerts`, `PATCH/DELETE /v1/alerts/{id}` | `AlertRule[]` |
| `useChat` | `POST /v1/ai/chat` (SSE stream) | stream of events |
| (sentiment) | `GET /v1/ai/sentiment/{symbol}` | news and scores |
| (filings Q&A) | `POST /v1/ai/filings/ask` | answer with citations |
| (live quotes) | `WS /v1/stream` (subscribe `{symbols:[...]}`) | quote updates |

Auth and portfolio management on the gateway: `POST /v1/auth/register|login|refresh|logout`, `GET/POST /v1/portfolios`, `GET/PATCH/DELETE /v1/portfolios/{id}`, `GET /v1/health`.

### 10.2 Extra types the backend must add to `types.ts`

```ts
export type DrawdownPoint = { date: string; drawdownPct: number }; // 0 or negative
export type OptimizeRequest = {
  strategy: 'max_sharpe' | 'min_vol' | 'hrp';
  maxWeightPct: number;      // 5 to 40
  lookbackYears: 1 | 3 | 5;
};
export type FrontierPoint = { volatility: number; expectedReturn: number };
export type OptimizeResult = {
  frontier: FrontierPoint[];
  current: FrontierPoint;
  optimal: FrontierPoint;
  targetWeights: { symbol: string; weightPct: number }[];
  trades: TradeSuggestion[];
  cashNeeded: number;        // trades must net against available cash
};
export type BacktestRequest = {
  strategy: 'max_sharpe' | 'hrp' | 'equal_weight';
  rebalance: 'monthly' | 'quarterly' | 'yearly';
  startingCapital: number;
  walkForward: boolean;
  costBps?: number;
};
export type BacktestResult = {
  series: { date: string; [strategyOrBenchmark: string]: number | string }[];
  rows: BacktestRow[];
};
export type MonteCarloResult = { percentiles: { p10: number; p50: number; p90: number }; probabilityOfGoal: number; paths?: number[][] };
```

### 10.3 Example payloads

`GET /v1/portfolios/42/summary`
```json
{ "totalValue": 1248300, "todayChange": { "pct": 0.68, "amount": 8420 },
  "totalReturnPct": 18.4, "xirrPct": 14.2, "sharpe": 1.12, "benchmarkSharpe": 0.84,
  "riskScore": 6, "maxDrawdownPct": -14.6 }
```

`POST /v1/portfolios/42/optimize`  body `{ "strategy": "max_sharpe", "maxWeightPct": 15, "lookbackYears": 3 }`
```json
{ "frontier": [{ "volatility": 6.1, "expectedReturn": 7.9 }],
  "current": { "volatility": 12.4, "expectedReturn": 11.2 },
  "optimal": { "volatility": 10.8, "expectedReturn": 13.5 },
  "targetWeights": [{ "symbol": "TCS", "weightPct": 5.0 }],
  "trades": [{ "symbol": "TCS", "currentPct": 7.7, "targetPct": 5.0, "side": "Sell", "amount": 33700 }],
  "cashNeeded": 0 }
```

`POST /v1/ai/chat`  body `{ "sessionId": "...", "message": "Is my portfolio too concentrated in tech?" }`  SSE events:
`step` (tool call started or finished), `token` (text chunk), `sources` (list), `done`.

---

## 11. Data model (Postgres)

Primary keys are UUIDs. All user-owned tables carry `user_id` and are protected by **Row Level Security**.

| Table | Key columns |
|---|---|
| `users` | id, email, password_hash (or Supabase Auth id), created_at |
| `user_settings` | user_id, base_currency, benchmark_symbol, risk_free_rate, cost_basis_method |
| `portfolios` | id, user_id, name, created_at |
| `instruments` | symbol (unique), exchange, name, asset_class, sector, currency, isin |
| `transactions` | id, portfolio_id, symbol, type (Buy/Sell/Dividend), qty, price, fees, traded_at, source (manual/csv), created_at |
| `prices_eod` | symbol, date, open, high, low, close, adj_close, volume, source. Unique (symbol, date) |
| `fx_rates` | pair, date, rate |
| `watchlist` | user_id, symbol, added_at |
| `alert_rules` | id, user_id, type, symbol_or_scope, condition_json, channels, enabled, status |
| `alert_events` | id, rule_id, triggered_at, message |
| `analytics_cache` | portfolio_id, metric, params_hash, result_json, computed_at. Unique (portfolio_id, metric, params_hash) |
| `news` | id, symbol, headline, url, published_at, sentiment_label, sentiment_score |
| `doc_chunks` | id, source, symbol, text, embedding (vector), metadata_json |
| `chat_sessions` / `chat_messages` | session_id, user_id, role, content, tool_calls_json, sources_json, created_at |
| `audit_log` | id, user_id, action, entity, entity_id, at |

Rules:
- Holdings are **views or computed results**, never stored as mutable rows.
- Money columns use `NUMERIC(18,4)`.
- Prices are stored **adjusted** (`adj_close`) for splits and dividends, and analytics use `adj_close`.
- Index `transactions(portfolio_id, traded_at)` and `prices_eod(symbol, date)`.

---

## 12. Market data strategy

**Provider roles**
- **EOD history and fundamentals:** yfinance (India `.NS`/`.BO`), Twelve Data as fallback.
- **Live quotes:** Finnhub WebSocket (one connection owned by the gateway). Free symbol coverage for Indian stocks may be limited, so verify before promising it. Fallback is delayed REST quotes.
- **Mutual fund NAVs:** AMFI daily NAV file.
- **News:** free news APIs or RSS feeds for headlines (verify terms), scored by FinBERT.
- **Filings:** SEC EDGAR for US companies. For Indian companies, use the exchanges' public filings (verify access and terms before building).

**Rules**
1. A single `market_data` module in the engine is the **only** code that calls vendors. Everything else reads Postgres or Redis.
2. Fallback order per data type, configured in one place. Failures are logged and skipped, never thrown to users.
3. **TTLs:** live quote 30 to 60 s in Redis. Intraday history 15 min. EOD history: stored permanently, refreshed nightly.
4. **Rate-limit budgeting:** a token-bucket per provider. Nightly ingestion runs in batches, resuming where it stopped.
5. Symbol mapping table normalizes vendor symbols (`RELIANCE.NS` and `NSE:RELIANCE`).
6. Corporate actions: store adjusted prices and keep the raw close.
7. Data-quality checks on ingestion: no negative prices, gap detection, outlier flag, a "stale data" indicator in the UI when a price is older than expected.
8. Document in the chapter that free data is delayed and unofficial, and what that means for results.

**Scheduled jobs (GitHub Actions cron)**
- Nightly (after Indian market close): EOD prices for all instruments in any portfolio or watchlist.
- Hourly during market hours: alert evaluation.
- Daily: news fetch and sentiment scoring.
- Every 10 minutes: keep-alive ping to avoid free-tier sleep (or accept cold starts and show a "waking up" state).

---

## 13. Quant engine specification

Conventions: daily returns from `adj_close`, 252 trading days/year, risk-free rate configurable (default 6% annual), benchmark Nifty 50 (`^NSEI`). Every metric has a unit test against a reference (QuantStats or a hand-computed spreadsheet).

| Metric | Definition |
|---|---|
| Time-weighted return | Chain-linked sub-period returns between cash flows |
| XIRR | Solve for the rate where the NPV of dated cash flows (buys negative, sells/dividends and ending value positive) is zero |
| Volatility | stdev(daily returns) × √252 |
| Sharpe | (annualized return − rf) / annualized volatility |
| Sortino | (annualized return − rf) / downside deviation (returns below the daily rf) × √252 |
| Beta | Cov(portfolio, benchmark) / Var(benchmark) |
| Max drawdown | Min over time of (value / running peak − 1) |
| VaR 95% (1-day) | Historical 5th percentile of daily returns (parametric as a cross-check). CVaR is the mean of returns below it |
| Correlation | Pearson on daily returns over the selected window |
| Risk score (1 to 10) | Documented weighted score of volatility, max drawdown and concentration (HHI), mapped to 1 to 10. Weights stated in the chapter |
| Concentration | Sector and single-name weights against user limits, HHI |

**Optimization**
- Expected returns: historical mean or CAPM shrinkage. Covariance: Ledoit-Wolf shrinkage (never raw sample covariance on short windows).
- Strategies: max Sharpe, min volatility, HRP (PyPortfolioOpt, Riskfolio-Lib). Constraints: long-only, per-asset max weight, optional sector cap.
- Frontier: sample about 50 target-return points between min-vol and max-return.
- **Rebalance:** convert target weights to trades with current prices and lot rounding. Trades must net against available cash (sells fund buys), include a fees estimate, and skip trades smaller than a threshold.

**Monte Carlo:** bootstrap or geometric Brownian motion from the covariance matrix, 5,000 to 10,000 paths, report P10/P50/P90 and the probability of reaching the goal.

**Backtest:**
- Walk-forward: train window 3 years, test on the next period, roll forward at each rebalance date. No look-ahead (use only data available at each date).
- Parameters: rebalance frequency, starting capital, transaction cost in basis points.
- Outputs: equity curve per strategy, CAGR, volatility, Sharpe, max drawdown, final value, plus the benchmark.
- Always label results as out-of-sample and add the "past performance" note.

**Stress tests:** replay historical return windows (2008, COVID) on current weights using proxy series where an asset did not exist. Rate shock uses a duration-based approximation for debt. State the approximations in the UI and chapter.

---

## 14. AI layer

**Agent design**
1. User message arrives at `POST /v1/ai/chat`.
2. The engine builds a system prompt: "Never invent numbers. Use tools for every figure. Cite sources. Not investment advice."
3. The LLM selects tools, and the engine executes them against the user's data.
4. The LLM writes the answer **only from tool outputs**. The engine streams `step`, `token`, `sources` and `done` events.
5. The full exchange (question, tool calls, outputs, answer) is logged for evaluation.

**Tools (all read-only)**
`get_summary`, `get_holdings`, `get_allocation`, `get_risk_metrics`, `get_correlation`, `get_sector_weights`, `get_performance(range)`, `get_attribution(range)`, `run_rebalance(strategy, constraints)` (returns a suggestion, never executes), `get_news_sentiment(symbol)`, `search_filings(query, symbol)`.

**Guardrails**
- No tool that changes data. No trade execution, ever.
- Numbers in answers must match tool outputs. A post-check extracts numbers from the answer and verifies each against the tool outputs, and flags mismatches.
- No personalized "buy this" commands. Phrase as analysis plus a disclaimer.
- Prompt-injection safety: text from news and filings is treated as data, never instructions.
- Privacy: send aggregated, anonymized figures to external LLMs. No names, emails or account identifiers.

**Models**
- Sentiment: FinBERT on headlines (batch in the nightly job, cache results).
- RAG: chunk documents, embed with sentence-transformers, store in pgvector, retrieve the top-k, cite the source link and passage.
- LLM chat: `LLMClient` interface with providers Gemini, Groq, Ollama. Retry and fallback on rate limit. Request logging with token counts.

**Evaluation (feeds the chapter, see Section 19)**
- Numeric faithfulness: the share of numbers in answers that match tool outputs, compared with an ungrounded baseline.
- Tool-selection accuracy on a hand-written test set of 50 to 100 questions.
- Latency and failure rate under free-tier limits.

---

## 15. Infrastructure and DevOps

**Repository (monorepo `folio/`)**
```
.github/ (workflows, copilot-instructions.md)
docs/    (DESIGN_SPEC.md, PROJECT_BRIEF.md, PROGRESS.md, design/*.png)
web/     (React app)
gateway/ (Node)
engine/  (FastAPI)
infra/   (docker-compose, sql migrations, scripts)
```

**Engine layout (`engine/app/`):** `main.py`, `api/v1/` (routers per area), `core/` (config, security, logging), `services/` (portfolio, analytics, optimize, backtest, ai), `market_data/` (providers, cache, fallback), `models/` (SQLAlchemy), `schemas/` (Pydantic), `jobs/` (ingestion, alerts, sentiment), `tests/`.

**Environments:** local (Docker Compose: Postgres, Redis, engine, gateway, web), staging (optional), production (Vercel + Render + Supabase + Upstash).

**Environment variables (names only)**
`DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `INTERNAL_SERVICE_TOKEN`, `FINNHUB_API_KEY`, `TWELVE_DATA_API_KEY`, `ALPHA_VANTAGE_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `OLLAMA_URL`, `SENTRY_DSN`, `ALLOWED_ORIGINS`. Never commit `.env`. Provide `.env.example`.

**CI/CD (GitHub Actions)**
- On every pull request: lint (ESLint, Ruff), type-check (tsc, mypy), tests (Vitest, pytest), build.
- On merge to `main`: deploy frontend to Vercel, services to Render, run DB migrations.
- Cron workflows for the jobs in Section 12.

**Observability:** structured JSON logs with request IDs, `/v1/health` and `/v1/ready` endpoints, Sentry free tier, basic latency and cache-hit-rate counters (these double as chapter data).

---

## 16. Security, privacy and compliance

- Passwords hashed with argon2 or bcrypt (or delegated to Supabase Auth). Short-lived access tokens plus refresh tokens. httpOnly, Secure, SameSite cookies. CSRF protection for cookie auth.
- Row Level Security so users can only read their own rows. The engine checks portfolio ownership on every request.
- Input validation everywhere (Zod at the gateway, Pydantic in the engine). Strict CORS allow-list. Rate limiting per user and per IP.
- Secrets only in environment variables. Dependency scanning (Dependabot).
- Privacy: collect the minimum. Delete-my-data endpoint (P2). No personal data sent to LLMs or third-party APIs.
- Compliance wording: "Educational tool, not investment advice" on every page. Do not present outputs as recommendations. Do not offer this as a public advisory service without checking SEBI investment-adviser rules.
- Data licensing: respect each provider's terms (for example, non-commercial limits on free plans). Do not redistribute vendor data.

---

## 17. Testing and quality

- **Quant correctness:** unit tests for every metric against reference values, property tests (for example weights sum to 1, drawdown ≤ 0, correlation in [−1, 1]).
- **Ledger tests:** replaying transactions gives correct quantity, average cost and realized P&L, including partial sells and dividends.
- **API tests:** pytest with a test database. Contract tests that response shapes match `types.ts`.
- **Frontend:** Vitest and React Testing Library for components, Playwright for 3 to 5 core flows.
- **AI:** the evaluation set from Section 14, run in CI on a small subset.
- **Performance:** load test the cache-first design to find how many users the free tiers can support.
- **Accessibility:** keyboard-only pass and an automated check (axe) on every page.

---

## 18. Roadmap (14 weeks)

| Weeks | Deliverable | Status |
|---|---|---|
| 0 | Planning, design canvas, DESIGN_SPEC, brief, repo scaffold | Done |
| 1 to 2 | Frontend shell and all screens on mock data (Copilot prompts) | In progress |
| 3 | Backend foundation: repo layout, Docker Compose, DB schema and migrations, auth | Next |
| 4 | Market data module, ingestion jobs, ledger and holdings endpoints | |
| 5 to 6 | Performance and risk analytics endpoints, connect frontend hooks | |
| 7 to 8 | Optimization, rebalance, Monte Carlo, backtest | |
| 9 to 10 | AI: agent with tools, sentiment, RAG, faithfulness checks | |
| 11 | Watchlist, alerts engine, live quotes WebSocket | |
| 12 | Hardening: security, error states, cold-start handling, deployment | |
| 13 to 14 | Evaluation experiments, write the chapter | |

---

## 19. Book chapter plan

**Target:** a chapter in a book series or proceedings that is indexed in Scopus. Honest notes:
- Scopus indexes **sources** (series, proceedings), not every chapter automatically. Before committing, check that the specific series is currently in Scopus's source list, and ask about indexing timing and any fees.
- Be wary of publishers that guarantee indexing. That is a common predatory-publisher pattern.
- Plan for review and revision time. Indexing can lag publication.

**Contribution (needs a clear claim beyond "we built an app")**
1. A zero-cost, rate-limit-aware architecture for portfolio analytics, with measured cache-hit rates, latency and user capacity.
2. A numerically grounded LLM advisor, with measured numeric faithfulness against an ungrounded baseline.
3. (Optional) A comparison of allocation methods on Indian market data under out-of-sample walk-forward testing.

**Experiments**
- E1: Walk-forward backtests of max Sharpe vs HRP vs equal-weight vs Nifty 50 (CAGR, volatility, Sharpe, max drawdown, turnover, cost sensitivity). Report negative results honestly.
- E2: Ablation of the sentiment signal (with vs without) on a simple strategy or risk flag.
- E3: LLM faithfulness: grounded (tools) vs ungrounded on the 50 to 100 question set. Metrics: numeric match rate, tool-selection accuracy, refusal behavior.
- E4: Load and cache test: requests per second, p95 latency, cache hit rate, how many users fit within the free-tier limits.
- E5: (Optional) a small usability study (5 to 10 users, task completion and a SUS questionnaire).

**Outline**
1. Abstract. 2. Introduction and motivation. 3. Related work (robo-advisors, portfolio optimization, LLMs in finance, retrieval grounding). 4. System architecture. 5. Methodology (data, metrics, optimizers, backtest protocol, AI grounding). 6. Implementation. 7. Evaluation (E1 to E5). 8. Discussion, limitations, ethics (data quality, overfitting, not advice). 9. Conclusion and future work. References.

**Ethics and limits to state:** free data is delayed and unofficial. Backtests are not predictions. The LLM can still misread results, so the system shows its sources. The tool is educational.

---

## 20. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Free API limits or blocks (especially yfinance) | Cache-first design, multi-provider fallback, nightly batch ingestion, stale-data indicator |
| Incorrect financial math | Reference-based unit tests, documented formulas, peer review of metrics |
| LLM hallucination | Tool-grounded answers, numeric post-check, source display, disclaimers |
| Free LLM quota changes | Provider-agnostic client with fallback and local Ollama |
| Free hosting cold starts | Keep-alive ping or a "waking up" UI state |
| Scope creep | MVP vs P2 labels, decision log, no widget builder |
| AI-generated code errors | Review every diff, build and test after each prompt, small commits |
| Chapter lacks novelty | Pick the contributions in Section 19 early and design experiments first |
| Legal and compliance | Educational framing, no execution, no advisory claims, respect data terms |
| Predatory publisher | Verify the series in Scopus's source list before submitting |

---

## 21. Open questions (decide before or during backend)

1. **Auth:** Supabase Auth vs custom JWT in the gateway. (Recommendation: Supabase Auth, less to build and secure.)
2. **Keep the Node gateway?** Keep if WebSocket fan-out and caching are wanted. Drop if time is tight.
3. **Live quotes for NSE/BSE:** which free provider actually covers them? Needs a quick test.
4. **News and filings source for Indian companies** (terms and access).
5. **Cost basis method:** average cost (simple) vs FIFO (tax-correct). Default average.
6. **Publisher and series** for the chapter (Scopus check).
7. **US market support** in v1 or later.

---

## 22. Appendix: frontend data contracts (`web/src/api/types.ts`)

The backend responses must match these exactly.

```ts
export type Delta = { pct: number; amount?: number };

export type Summary = {
  totalValue: number; todayChange: Delta; totalReturnPct: number; xirrPct: number;
  sharpe: number; benchmarkSharpe: number; riskScore: number; maxDrawdownPct: number;
};

export type Holding = {
  symbol: string; name: string; initials: string;
  assetClass: 'Equity' | 'Debt' | 'Gold' | 'Cash';
  qty: number; avgCost: number; price: number; value: number;
  weightPct: number; pl: number; plPct: number; dayPct: number;
};

export type Txn = {
  id: string; date: string; type: 'Buy' | 'Sell' | 'Dividend';
  symbol: string; qty: number; price: number; fees: number; amount: number; // signed
};

export type SeriesPoint = { date: string; portfolio: number; benchmark: number }; // indexed to 100
export type AllocationRow = { assetClass: string; pct: number; amount: number };
export type Quote = { symbol: string; initials: string; price: number; dayPct: number; spark: number[] };
export type RiskMetrics = { volatility: number; sharpe: number; sortino: number; beta: number; maxDrawdown: number; var95: number };
export type Correlation = { labels: string[]; matrix: number[][] };
export type StressRow = { scenario: string; portfolioPct: number; benchmarkPct: number };
export type TradeSuggestion = { symbol: string; currentPct: number; targetPct: number; side: 'Buy' | 'Sell'; amount: number };
export type BacktestRow = { strategy: string; cagr: number; volatility: number; sharpe: number; maxDrawdown: number; finalValue: number };
export type WatchRow = Quote & { name: string; rangePos: number; alert?: string };
export type AlertRule = { id: string; title: string; description: string; status: 'Triggered' | 'Watching'; detail?: string; enabled: boolean };
export type ChatMessage = { role: 'user' | 'assistant'; text: string; sources?: string[]; steps?: string[] };
```

**Sample data in the design (illustrative, not rules):** total value ₹12,48,300; holdings RELIANCE, HDFCBANK, GOLDBEES, TCS, INFY, NIFTYBEES; allocation Equity 62%, Debt 18%, Gold 8%, Cash 12%; example alert "Technology weight above 25%". Known quirks: the dashboard top-5 list omits GOLDBEES (real data must sort by weight), sample optimizer trades do not net to zero (the real engine must net against cash), Sharpe values differ by window.

---

## 23. Backend build plan (the proposed next step)

1. **Foundation:** `engine/` FastAPI project, config, logging, `/v1/health`, Docker Compose with Postgres and Redis, Alembic migrations for the Section 11 schema.
2. **Ledger and holdings:** transaction CRUD and CSV import, the holdings computation with tests (average cost, realized P&L, dividends).
3. **Market data module:** providers, fallback, caching, nightly ingestion job, instrument search.
4. **Portfolio analytics:** summary, performance (TWR and XIRR), allocation, risk metrics, drawdown, correlation, stress tests, all with reference tests.
5. **Connect the frontend:** replace mock hooks with real calls, one hook at a time, checking each against `types.ts`.
6. **Optimization, rebalance, Monte Carlo, backtest.**
7. **Gateway (Node):** auth, proxying, caching, WebSocket fan-out.
8. **AI layer:** tools, agent loop, SSE streaming, guardrails and faithfulness checks, sentiment, RAG.
9. **Alerts engine, deployment, hardening, evaluation experiments.**
