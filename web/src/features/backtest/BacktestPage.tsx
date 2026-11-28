import { useState } from 'react'
import type {
  BacktestRequest,
  BacktestRow,
  BacktestStrategy,
  RebalanceFrequency,
} from '../../api/types'
import { useBacktest } from '../../api/useBacktest'
import LineChart from '../../components/charts/LineChart'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import { formatINR, formatPct } from '../../lib/format'

const strategies: readonly BacktestStrategy[] = [
  'Maximum Sharpe',
  'Hierarchical risk parity',
  'Equal weight',
]
const rebalances: readonly RebalanceFrequency[] = ['Quarterly', 'Monthly', 'Yearly']

function BacktestLoading() {
  return (
    <div aria-label="Backtest in progress" className="flex flex-col gap-3" role="status">
      <Skeleton className="h-[180px] rounded-lg" />
      <span className="sr-only">Calculating strategy performance and out-of-sample results</span>
    </div>
  )
}

export default function BacktestPage() {
  const [strategy, setStrategy] = useState<BacktestStrategy>('Maximum Sharpe')
  const [rebalance, setRebalance] = useState<RebalanceFrequency>('Quarterly')
  const [capitalInput, setCapitalInput] = useState(formatINR(1_000_000))
  const [walkForward, setWalkForward] = useState(true)
  const [inputError, setInputError] = useState('')
  const backtest = useBacktest()
  const startingCapital = Number(capitalInput.replace(/\D/g, ''))
  const request: BacktestRequest = { strategy, rebalance, startingCapital, walkForward }

  const columns: DataTableColumn<BacktestRow>[] = [
    {
      key: 'strategy',
      header: 'Strategy',
      align: 'left',
      render: (row) => row.strategy,
    },
    { key: 'cagr', header: 'CAGR', render: (row) => formatPct(row.cagr) },
    {
      key: 'volatility',
      header: 'Volatility',
      render: (row) => formatPct(row.volatility),
    },
    { key: 'sharpe', header: 'Sharpe', render: (row) => row.sharpe.toFixed(2) },
    {
      key: 'max-drawdown',
      header: 'Max drawdown',
      render: (row) => formatPct(row.maxDrawdown),
    },
    {
      key: 'final-value',
      header: 'Final value',
      render: (row) => formatINR(row.finalValue),
    },
  ]

  function runBacktest() {
    if (!Number.isSafeInteger(startingCapital) || startingCapital <= 0) {
      setInputError('Enter a starting capital greater than ₹0.')
      return
    }

    setInputError('')
    backtest.mutate(request)
  }

  return (
    <div className="flex flex-col gap-[16px]">
      <header className="flex flex-col items-start justify-between gap-[12px] sm:flex-row">
        <div>
          <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
            Backtest
          </h1>
          <p className="mt-1 mb-0 text-sm leading-5 text-muted">
            Test a strategy on past data, with out-of-sample checks.
          </p>
        </div>
        <Button
          className="min-h-[44px] shrink-0"
          disabled={backtest.isPending}
          onClick={runBacktest}
        >
          {backtest.isPending ? 'Running backtest...' : 'Run backtest'}
        </Button>
      </header>

      <section
        aria-label="Backtest setup and growth chart"
        className="grid grid-cols-1 items-stretch gap-[12px] lg:grid-cols-[1fr_2fr]"
      >
        <Card className="flex min-h-[322px] min-w-0 flex-col gap-[8px]">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">Setup</h2>
          <label className="block text-[14px] leading-5 text-ink" htmlFor="backtest-strategy">
            Strategy
            <select
              className="mt-1 block min-h-[44px] w-full rounded-lg border border-input-border bg-card px-3 text-[14px] text-ink"
              id="backtest-strategy"
              onChange={(event) => {
                const nextStrategy = strategies.find(
                  (option) => option === event.currentTarget.value,
                )
                if (nextStrategy) {
                  setStrategy(nextStrategy)
                }
              }}
              value={strategy}
            >
              {strategies.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] leading-5 text-ink" htmlFor="backtest-rebalance">
            Rebalance
            <select
              className="mt-1 block min-h-[44px] w-full rounded-lg border border-input-border bg-card px-3 text-[14px] text-ink"
              id="backtest-rebalance"
              onChange={(event) => {
                const nextRebalance = rebalances.find(
                  (option) => option === event.currentTarget.value,
                )
                if (nextRebalance) {
                  setRebalance(nextRebalance)
                }
              }}
              value={rebalance}
            >
              {rebalances.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[14px] leading-5 text-ink" htmlFor="starting-capital">
            Starting capital
            <input
              className="mt-1 block min-h-[44px] w-full rounded-lg border border-input-border bg-card px-3 text-[14px] text-ink"
              id="starting-capital"
              inputMode="numeric"
              onChange={(event) => {
                const digits = event.currentTarget.value.replace(/\D/g, '')
                setCapitalInput(digits ? formatINR(Number(digits)) : '')
                setInputError('')
              }}
              type="text"
              value={capitalInput}
            />
          </label>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] leading-5 text-ink">
            <input
              checked={walkForward}
              className="size-3.5 accent-brand"
              onChange={(event) => setWalkForward(event.currentTarget.checked)}
              type="checkbox"
            />
            Walk-forward validation
          </label>
          {inputError && (
            <p className="m-0 text-sm text-loss" role="alert">
              {inputError}
            </p>
          )}
        </Card>

        <Card aria-busy={backtest.isPending} className="min-h-[322px] min-w-0">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">
            Growth of {formatINR(startingCapital || 0)}, 2019 to 2026
          </h2>
          <div className="mt-[12px]">
            {backtest.isPending ? (
              <BacktestLoading />
            ) : backtest.isError ? (
              <ErrorState
                message="Backtest failed."
                onRetry={() => backtest.mutate(request)}
              />
            ) : backtest.result.series.length > 0 ? (
              <>
                <LineChart
                  ariaLabel="From 2019 to 2026, Maximum Sharpe and Equal weight grew more than the Nifty 50 benchmark."
                  series={backtest.result.series}
                />
                <ul
                  aria-label="Chart legend"
                  className="mt-2 mb-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 text-[12px] leading-4 text-muted"
                >
                  {backtest.result.series.map((series) => (
                    <li className="flex items-center gap-1" key={series.label}>
                      <span
                        aria-hidden="true"
                        className="w-3 border-t-2"
                        style={{
                          borderColor: series.color,
                          borderTopStyle: series.dashStyle === 'dashed' ? 'dashed' : 'solid',
                        }}
                      />
                      {series.label}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <EmptyState
                actionLabel="Run backtest"
                message="No performance data is available."
                onAction={runBacktest}
              />
            )}
          </div>
        </Card>
      </section>

      {!backtest.isError && <Card className="min-w-0">
        <h2 className="mt-0 mb-2 text-[15px] leading-5 font-semibold text-ink">
          Results (out of sample)
        </h2>
        {backtest.isPending ? (
          <div aria-hidden="true" className="flex flex-col gap-3 py-2">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton className="h-6 rounded" key={index} />
            ))}
          </div>
        ) : backtest.result.rows.length > 0 ? (
          <DataTable
            columns={columns}
            label="Out-of-sample backtest results"
            rowKey={(row) => row.strategy}
            rows={backtest.result.rows}
          />
        ) : (
          <EmptyState
            actionLabel="Run backtest"
            message="No out-of-sample results are available."
            onAction={runBacktest}
          />
        )}
        <p className="mt-3 mb-0 text-[12px] leading-4 text-muted">
          Past performance does not predict future results. Costs and taxes are not included.
        </p>
      </Card>
      }
    </div>
  )
}
