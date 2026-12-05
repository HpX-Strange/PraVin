# Folio Engine

The Folio Engine is the versioned FastAPI service. Local demo mode uses in-memory fixtures
and does not require PostgreSQL. Set `DATABASE_URL` only when you want database-backed
ownership, migrations, or seeded sample records.

## Windows PowerShell setup

From the repository root, create and activate a virtual environment, install the engine and
development dependencies, and create the local environment file:

```powershell
cd engine
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e ".[dev]"
Copy-Item .env.example .env
```

Edit `engine/.env` and set `JWT_SECRET` to a private local value. Keep `ENV=local` and leave
`DATABASE_URL` blank for the local demo. The API's mock-backed endpoints and unit tests run
without a database URL.

If PowerShell blocks activation, allow scripts for the current terminal with
`Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`, then activate again.

The service is available at `http://127.0.0.1:8000`; interactive API documentation is at
`http://127.0.0.1:8000/docs`. `GET /v1/health` is a liveness check. `GET /v1/ready` runs
`SELECT 1` against PostgreSQL and reports unavailable if the database cannot be reached.

## Local authentication and sample data

Keep `ENV=local` for local development. Start the server from `engine/` with:

```powershell
uvicorn app.main:app --reload
```

With no database configured, the dev-token route uses a fixed local demo identity and the
portfolio endpoints accept the fixed demo portfolio ID; responses come from in-memory
fixtures. No seed step is needed. If you configure a database and apply its schema, create
the sample user, the "Long-term growth" portfolio, and its six transactions with:

```powershell
python -m scripts.seed
```

In the local environment, `POST /v1/auth/dev-token` returns a bearer token valid for
eight hours. Send it as `Authorization: Bearer <accessToken>` to access the versioned API.
The development-token endpoint returns 404 unless `ENV=local`. It is not a registration
or login flow; production authentication remains the responsibility of the selected
provider and gateway.

## Database

Set `DATABASE_URL` in `engine/.env` to the hosted PostgreSQL URL. Alembic normalizes
PostgreSQL URLs to SQLAlchemy's asyncpg driver, translating Supabase's `sslmode` URL
parameter to asyncpg's `ssl` parameter. Both asyncpg and SQLAlchemy prepared-statement
caches are disabled on every connection; this avoids stale prepared statements with
Supabase transaction poolers and also works with direct connections.

Apply the initial schema from `engine/` with:

```powershell
alembic upgrade head
```

After migration, run the sample data seed from `engine/` with `python -m scripts.seed`.
Run the test suite from `engine/` with `pytest`; the PostgreSQL integration test is skipped
when `DATABASE_URL` is unset.

The migration enables the `vector` extension, creates the tables and enables RLS policies
for user-owned tables. Database integration tests create their own randomly named `test_*`
schema, use SQLAlchemy's schema translation for all ORM tables, and drop only that schema
after the test.

## Quality checks

Run from `engine/` with the virtual environment active:

```powershell
ruff check .
ruff format --check .
mypy
pytest
```

`mypy` checks `app/` in strict mode and checks `tests/` with relaxed defaults.

## Folder layout

- `app/api/` - versioned FastAPI routers and endpoint handlers.
- `app/core/` - configuration, security, logging, caching, and shared dependencies.
- `app/db/` - SQLAlchemy base, async sessions, and database models.
- `app/jobs/` - background job package.
- `app/market_data/` - external market-data integration package.
- `app/mocks/` - deterministic in-memory sample data.
- `app/schemas/` - Pydantic request and response schemas.
- `app/services/` - application service package.
- `alembic/` - database migration environment and revisions.
- `scripts/` - operational scripts, including development data seeding.
- `tests/` - API, unit, database, and frontend/backend contract tests.
