# Folio progress

## Dashboard (`/`)

- Implemented the dashboard layout and shared UI/chart components.
- Added typed dashboard mock data and TanStack Query hooks with 350-550 ms delays.
- Verified top holdings sort by weight and include GOLDBEES.
- Checked the 1280px layout, keyboard-operable chart tooltip, and 390px layout without horizontal overflow.
- `npm --prefix web run build` passes.

## Holdings (`/holdings`)

- Added the holdings table with asset-class pills, symbol filtering, and CSV export.
- Reused the existing six mock positions and applied asset-class filtering in `useHoldings`.
- Added the shared accessible `FilterPills` control and linked the add-transaction action to Transactions.
- Verified the 1280px layout and `npm --prefix web run build`.

## Transactions (`/transactions`)

- Added the six-row transaction ledger, client-side type and period filters, summary tiles, and signed cash-flow amounts.
- Added a shared accessible transaction modal with validation, in-memory mutation, and query invalidation; wired Dashboard and Holdings actions to open it.
- Matched the supplied 1280px screenshot layout; September dates use the spec's `Sep` abbreviation.
- `npm --prefix web run build` passes.

## Analytics (`/analytics`)

- Added the analytics risk metrics, drawdown chart, correlation heatmap, and stress-test table using typed mock data and API hooks.
- Added accessible range tabs that pass the selected 1Y/3Y/5Y range to the risk metrics query.
- Matched the supplied 1280px screenshot layout; `npm --prefix web run build` passes.

## Optimizer (`/optimizer`)

- Added the strategy, max-weight and lookback controls; mock optimization mutation with loading state; and the accessible efficient-frontier chart.
- Added the suggested-trades table with buy/sell chips and browser-generated CSV export.
- Matched the supplied 1280px screenshot layout, with the requested action chips replacing colored Buy/Sell text; `npm --prefix web run build` passes.

## Backtest (`/backtest`)

- Added the strategy, rebalance, starting-capital, and walk-forward controls plus the header backtest action.
- Added the mock `useBacktest` mutation, multi-series growth chart, and four out-of-sample result rows.
- Extended `LineChart` with per-series colors and dash styles while preserving the Dashboard chart behavior.
- Matches the supplied 1280px content layout while retaining the spec's 208px shared sidebar; the screenshot's wider apparent sidebar makes the content area slightly farther left and wider.
- `npm --prefix web run build` passes.

## Watchlist (`/watchlist`)

- Added the five spec rows, accessible 52-week `RangeBar`, signed daily changes, 1M sparklines, and alert buttons that navigate to Alerts.
- Added an in-memory symbol-add mutation with trimmed, case-insensitive duplicate and empty-input handling; symbols without mock quotes show no fabricated quote or chart values.
- `npm run build` passes. At 1280px, the shared 208px sidebar places content about 28px left of the screenshot, making the table about 32px wider; the input follows the spec's 220px width rather than the screenshot's approximately 246px field.

## Alerts (`/alerts`)

- Added the four spec alert rules, recent trigger list, accessible 44px checkbox toggle, and in-memory create/enable mutations through TanStack Query hooks.
- Added the validated New alert form with type, target, trigger condition, and notification choices; wired the page to `/alerts`.
- Matches the supplied 1280px card layout and uses the shared 208px sidebar. Compared with the screenshot, the content starts about 28px farther left and is about 31px wider; this follows the shared app shell rather than changing the sidebar for one page.
- `npm run build` passes.

## AI assistant (`/assistant`)

- Added the mock chat hook with word-by-word streaming, source attribution, and progressive answer-method steps; no model calls are made.
- Added the accessible chat bubbles, suggested prompts, pinned composer, and New chat action. Dashboard questions now navigate to the assistant and start that question.
- Kept the note that the model never calculates numbers itself.
- `npm run build` passes. At 1280px, the existing shared 208px sidebar makes content start about 23px left of the supplied screenshot, with the content area about 43px wider; the implementation retains the specified shared shell.

## Standard data states

- Added shared `Skeleton`, `EmptyState`, and `ErrorState` UI components and wired loading, empty, and retryable error states into data-driven pages, charts, chat, and mutation results.
- Mock requests now fail when the URL contains `?fail=1`, including query and mutation hooks; query retries are disabled so the error state is immediate and testable.
- Kept successful/loaded screen content unchanged. Verified `?fail=1` shows the Dashboard Retry state and the normal Dashboard still renders its loaded metrics and charts.
- `npm --prefix web run build` passes.

## Responsive layout

- Updated the shell's narrow-screen page padding while preserving the 1280px spacing and its existing under-1024px collapsible top navigation.
- Set analytics KPI tiles to one column below 640px, two columns at 640-1023px, and the six-column desktop layout from 1024px; all analytics two-column grids now start at 1024px.
- Moved the optimizer and backtest two-column layouts to the 1024px breakpoint, kept wide tables in their own horizontal scrollers, and stacked the Transactions header actions on mobile to prevent page overflow.
- Checked all nine routes at 390px, 768px and 1280px in the browser; found and fixed horizontal overflow in the narrow Transactions header. Confirmed the menu opens below 1024px and is hidden at 1280px.
- `npm --prefix web run build` passes.

## FastAPI engine

- Created `engine/` with a FastAPI app factory and lifespan, environment settings, JSON structured logging with request IDs, standardized error responses, CORS allow-list, in-memory TTL cache, and versioned health/readiness routes.
- Added SQLAlchemy async session support and models/migration for the complete section 11 data model, including UUID keys, timestamps, RLS policies, unique/index constraints, enums and pgvector embeddings. Holdings remain derived from transactions.
- `/v1/ready` now checks PostgreSQL with `SELECT 1`; Supabase URLs normalize `sslmode`, and asyncpg plus SQLAlchemy prepared-statement caches are disabled for pooler compatibility.
- Added an integration test isolated to a randomly named schema and updated the Windows setup/database instructions in `engine/README.md`.
- The local workspace has no `engine/.env` or `DATABASE_URL`, so the hosted migration and the database integration test could not be run here.

## Contract-first API stubs

- Added camelCase Pydantic v2 schemas and in-memory design fixtures for portfolio, analytics, market, watchlist, alert, backtest, optimization, Monte Carlo, and chat data.
- Added versioned portfolio, market, watchlist, alerts, and AI chat routes. Transaction creation validates its request, appends to the in-memory ledger, and returns HTTP 201; asset-class, transaction type/period, and time-series range filters are applied to fixtures.
- Added the chat SSE stream with typed `step`, `token`, `sources`, and `done` event payloads using the sample answer.
- Added endpoint contract tests and checked `/docs` plus OpenAPI route/method coverage.
- `ruff check .`, `mypy`, and `pytest -q` pass (37 passed, 1 database test skipped).
- The brief's section 10.2 optimizer/backtest definitions differ from `web/src/api/types.ts`; the API schemas follow the frontend contract as requested.

## Engine authentication and ownership

- Added HS256 JWT verification from `JWT_SECRET`, required `sub` and expiration claims, and consistent 401 errors for missing, invalid, or expired bearer tokens.
- Protected all `/v1` routes other than health/readiness and local dev-token issuance. Portfolio endpoints query the database for user ownership and use 404 for both missing and non-owned portfolios while retaining their mock responses.
- Added the local-only eight-hour dev token endpoint and an idempotent seed command for the dev user, "Long-term growth" portfolio, instruments, and six fixture transactions.
- Added auth and ownership coverage, plus local setup instructions. `ruff check .` and `mypy` pass; `pytest -q` passes (44 passed, 1 database test skipped).

## Engine quality tooling

- Configured Ruff and strict app mypy checks with relaxed test checking, added Ruff/basic pre-commit hooks, and added a frontend type-name to Pydantic schema contract test.
- Documented virtual environment and `.env` setup, server, migration, seed and test commands, plus the engine package layout.
- Verified Ruff lint/format checks, mypy, and pytest locally; 45 passed and the database integration test is skipped without `DATABASE_URL`.

## Web API smoke test

- Added the configurable API URL and mock-mode environment variables, a typed fetch client with standard API error parsing, and a development-only in-memory bearer token.
- Connected only `useSummary` and `useHoldings` to their versioned engine endpoints when mocks are disabled; the pages continue using the same response contracts and rendering.
- Centralized the smoke-test portfolio UUID and made the engine seed use that stable ID so development ownership checks accept these requests.
- `npm --prefix web run build` passes.

## Database-free local demo

- Made the local engine issue its development token and authorize the fixed demo portfolio without PostgreSQL; portfolio and holdings responses continue using in-memory fixtures.
- Kept database-backed ownership, migrations, and seed behavior available when `DATABASE_URL` is configured.
- Documented both local demo modes and added API coverage for the no-database token, summary, and holdings flow.