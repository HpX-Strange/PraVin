import { useState } from 'react'
import type { DataTableColumn } from '../../components/ui/DataTable'
import type {
  OptimizationLookback,
  OptimizationStrategy,
  OptimizeRequest,
  TradeSuggestion,
} from '../../api/types'
import { useOptimize } from '../../api/useOptimize'
import FrontierChart from '../../components/charts/FrontierChart'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import { formatINR, formatPct } from '../../lib/format'

const strategies: readonly OptimizationStrategy[] = [
  'Maximum Sharpe',
  'Minimum volatility',
  'Hierarchical risk parity',
]
const lookbacks: readonly OptimizationLookback[] = ['1 year', '3 years', '5 years']

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function downloadTrades(trades: TradeSuggestion[]) {
  const rows = [
    ['Holding', 'Current', 'Target', 'Action', 'Amount (INR)'],
    ...trades.map((trade) => [
      trade.symbol,
      `${trade.currentPct}%`,
      `${trade.targetPct}%`,
      trade.side,
      trade.amount,
    ]),
  ]
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'optimizer-trades.csv'
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

function OptimizationLoading() {
  return (
    <div aria-label="Optimization in progress" className="flex flex-col gap-3" role="status">
      <Skeleton className="h-[260px] rounded-lg" />
      <span className="sr-only">Calculating the efficient frontier and suggested trades</span>
    </div>
  )
}

export default function OptimizerPage() {
  const [strategy, setStrategy] = useState<OptimizationStrategy>('Maximum Sharpe')
  const [maxWeightPct, setMaxWeightPct] = useState(15)
  const [lookback, setLookback] = useState<OptimizationLookback>('3 years')
  const optimization = useOptimize()

  const columns: DataTableColumn<TradeSuggestion>[] = [
    {
      key: 'symbol',
      header: 'Holding',
      align: 'left',
      render: (trade) => trade.symbol,
    },
    {
      key: 'current',
      header: 'Current',
      render: (trade) => formatPct(trade.currentPct),
    },
    {
      key: 'target',
      header: 'Target',
      render: (trade) => formatPct(trade.targetPct),
    },
    {
      key: 'action',
      header: 'Action',
      render: (trade) => (
        <span className="inline-flex items-center gap-2">
          <Chip variant={trade.side === 'Buy' ? 'buy' : 'sell'}>{trade.side}</Chip>
          <span>{formatINR(trade.amount)}</span>
        </span>
      ),
    },
  ]

  const request: OptimizeRequest = { strategy, maxWeightPct, lookback }

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
          Optimizer
        </h1>
        <p className="mt-1 mb-0 text-sm leading-5 text-muted">
          Find a better risk and return balance, then review the trades before you act.
        </p>
      </header>

      <section
        aria-label="Portfolio optimization"
        className="grid grid-cols-1 items-stretch gap-3 lg:grid-cols-[1fr_2fr]"
      >
        <Card className="flex flex-col gap-3">
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-1 text-[15px] leading-5 font-semibold text-ink">Strategy</legend>
            <div className="flex flex-col">
              {strategies.map((option) => (
                <label
                  className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink"
                  key={option}
                >
                  <input
                    checked={strategy === option}
                    className="size-3.5 accent-brand"
                    name="optimization-strategy"
                    onChange={() => setStrategy(option)}
                    type="radio"
                    value={option}
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label
              className="block text-sm leading-5 text-ink"
              htmlFor="max-weight"
            >
              Max weight per holding: {maxWeightPct}%
            </label>
            <input
              aria-valuetext={`${maxWeightPct}%`}
              className="mt-1 block h-11 w-full cursor-pointer accent-brand"
              id="max-weight"
              max={40}
              min={5}
              onChange={(event) => setMaxWeightPct(Number(event.currentTarget.value))}
              type="range"
              value={maxWeightPct}
            />
          </div>

          <label className="block text-sm leading-5 text-ink" htmlFor="lookback-window">
            Lookback window
            <select
              className="mt-1 block min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
              id="lookback-window"
              onChange={(event) => {
                const nextLookback = lookbacks.find(
                  (period) => period === event.currentTarget.value,
                )
                if (nextLookback) {
                  setLookback(nextLookback)
                }
              }}
              value={lookback}
            >
              {lookbacks.map((period) => (
                <option key={period} value={period}>
                  {period}
                </option>
              ))}
            </select>
          </label>

          <Button
            className="w-full"
            disabled={optimization.isPending}
            onClick={() => optimization.mutate(request)}
          >
            {optimization.isPending ? 'Running optimization...' : 'Run optimization'}
          </Button>
        </Card>

        <Card aria-busy={optimization.isPending} className="min-w-0">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">Efficient frontier</h2>
          <div className="mt-2">
            {optimization.isPending ? (
              <OptimizationLoading />
            ) : optimization.isError ? (
              <ErrorState
                message="Optimization failed."
                onRetry={() => optimization.mutate(request)}
              />
            ) : optimization.result.frontier.curvePath ? (
              <FrontierChart frontier={optimization.result.frontier} />
            ) : (
              <EmptyState
                actionLabel="Run optimization"
                message="No efficient frontier data is available."
                onAction={() => optimization.mutate(request)}
              />
            )}
          </div>
        </Card>
      </section>

      <Card className="min-w-0">
        <div className="mb-2 flex min-h-11 items-center justify-between gap-3">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">Suggested trades</h2>
          <Button
            disabled={optimization.isPending || optimization.isError}
            onClick={() => downloadTrades(optimization.result.trades)}
            variant="secondary"
          >
            Export trade list
          </Button>
        </div>
        {optimization.isPending ? (
          <div aria-hidden="true" className="flex flex-col gap-3 py-2">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton className="h-6 rounded" key={index} />
            ))}
          </div>
        ) : optimization.isError ? null : optimization.result.trades.length > 0 ? (
          <DataTable
            columns={columns}
            label="Suggested portfolio trades"
            rowKey={(trade) => trade.symbol}
            rows={optimization.result.trades}
          />
        ) : (
          <EmptyState
            actionLabel="Run optimization"
            message="No suggested trades are available."
            onAction={() => optimization.mutate(request)}
          />
        )}
      </Card>
    </div>
  )
}
