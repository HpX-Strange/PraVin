# Folio: project rules
- Stack: React 18 + TypeScript (strict), Vite, Tailwind, React Router, TanStack Query, Recharts.
- All server data goes through hooks in `web/src/api/`. Components never call fetch directly.
- Until the backend exists, those hooks return data from `web/src/mocks/`.
- Money uses `formatINR()` (en-IN grouping, ₹). Percentages use one decimal place.
- Gains: #0F766E. Losses: #B42318. Always add an arrow or sign, never color alone.
- Brand: #3D4DB7. Page #F6F7F9, card #FFFFFF, border #E3E6EB, text #0F172A, muted #5B6472.
- Font: Inter, tabular numbers. Card radius 12px.
- Accessibility: semantic HTML, real buttons and links, 44px minimum touch targets, labelled inputs.
- Build one screen at a time. Match the screenshot in `docs/design/` and `docs/DESIGN_SPEC.md`.
- After each task: `npm run build` must pass. Update `docs/PROGRESS.md`.

## Backend rules (engine/)
- Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy 2.x async (asyncpg), Alembic, redis-py (asyncio), httpx, structlog.
- JSON is camelCase (Pydantic alias_generator=to_camel, populate_by_name=True). Python code is snake_case.
- Every endpoint is under /v1 with typed request and response models, a tag and a summary.
- Errors always look like {"error":{"code","message","details"}} with the right HTTP status.
- Layers: api (thin routers) -> services (logic) -> db / market_data. Routers never touch the database or vendors directly.
- Only the market_data package may call external data vendors.
- Holdings are derived from transactions and never stored as editable rows.
- Money: NUMERIC(18,4) in the DB, Decimal in services, float only at the JSON boundary.
- Never invent library names or versions. If unsure, ask me.
- After each task: run ruff, mypy and pytest and fix failures. Update docs/PROGRESS.md.