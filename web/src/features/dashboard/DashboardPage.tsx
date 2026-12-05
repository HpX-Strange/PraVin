import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAllocation } from '../../api/useAllocation'
import { PORTFOLIO_ID } from '../../api/config'
import { useHoldings } from '../../api/useHoldings'
import { useMarketWatch } from '../../api/useMarketWatch'
import { usePerformance } from '../../api/usePerformance'
import { useSummary } from '../../api/useSummary'
import LineChart from '../../components/charts/LineChart'
import DonutChart from '../../components/charts/DonutChart'
import Sparkline from '../../components/charts/Sparkline'
import WeightBar from '../../components/charts/WeightBar'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import InitialsAvatar from '../../components/ui/InitialsAvatar'
import KpiCard from '../../components/ui/KpiCard'
import SegmentedTabs from '../../components/ui/SegmentedTabs'
import Skeleton from '../../components/ui/Skeleton'
import { useAddTransactionModal } from '../../components/ui/TransactionModalProvider'
import type { Holding } from '../../api/types'
import { formatINR, formatPct } from '../../lib/format'

const performanceRanges = ['1M', '6M', '1Y', '5Y'] as const
type PerformanceRange = (typeof performanceRanges)[number]

function deltaLabel(value: number): string {
  return `${value >= 0 ? '▲' : '▼'} ${formatPct(Math.abs(value))}`
}

function MarketPrice({ symbol, price }: { symbol: string; price: number }) {
  if (symbol === 'NIFTY 50' || symbol === 'SENSEX') {
    return <>{new Intl.NumberFormat('en-IN').format(price)}</>
  }
  return <>{formatINR(price)}</>
}

function DashboardLoading() {
  return (
    <div aria-label="Loading dashboard" className="flex flex-col gap-3" role="status">
      <Skeleton className="h-11 rounded-lg" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton className="h-[122px]" key={index} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Skeleton className="h-[322px] lg:col-span-2" />
        <Skeleton className="h-[322px]" />
      </div>
      <Skeleton className="h-[130px]" />
      <span className="sr-only">Loading dashboard data</span>
    </div>
  )
}

function HoldingName({ holding }: { holding: Holding }) {
  return (
    <span className="inline-flex items-center gap-2">
      <InitialsAvatar initials={holding.initials} />
      <span className="font-medium text-ink-2">{holding.symbol}</span>
    </span>
  )
}

export default function DashboardPage() {
  const [range, setRange] = useState<PerformanceRange>('1Y')
  const [assistantQuestion, setAssistantQuestion] = useState('')
  const navigate = useNavigate()
  const openTransactionModal = useAddTransactionModal()
  const summaryQuery = useSummary(PORTFOLIO_ID)
  const performanceQuery = usePerformance(PORTFOLIO_ID, range)
  const allocationQuery = useAllocation(PORTFOLIO_ID)
  const marketWatchQuery = useMarketWatch()
  const holdingsQuery = useHoldings(PORTFOLIO_ID)
  const queries = [
    summaryQuery,
    performanceQuery,
    allocationQuery,
    marketWatchQuery,
    holdingsQuery,
  ]

  if (queries.some((query) => query.isPending)) {
    return <DashboardLoading />
  }

  if (queries.some((query) => query.isError)) {
    return (
      <Card>
        <ErrorState
          message="Dashboard data could not be loaded."
          onRetry={() => {
            void Promise.all(queries.map((query) => query.refetch()))
          }}
        />
      </Card>
    )
  }

  const summary = summaryQuery.data
  const performance = performanceQuery.data
  const allocation = allocationQuery.data
  const marketWatch = marketWatchQuery.data
  const holdings = holdingsQuery.data

  if (!summary || !performance || !allocation || !marketWatch || !holdings) {
    return (
      <Card>
        <ErrorState
          message="Dashboard data could not be loaded."
          onRetry={() => {
            void Promise.all(queries.map((query) => query.refetch()))
          }}
        />
      </Card>
    )
  }

  const topHoldings = [...holdings]
    .sort((left, right) => right.weightPct - left.weightPct)
    .slice(0, 5)

  function submitAssistantQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const question = assistantQuestion.trim()
    if (!question) {
      return
    }

    navigate('/assistant', { state: { question } })
  }

  const holdingColumns: DataTableColumn<Holding>[] = [
    {
      key: 'holding',
      header: 'Holding',
      align: 'left',
      render: (holding) => <HoldingName holding={holding} />,
    },
    {
      key: 'weight',
      header: 'Weight',
      render: (holding) => (
        <span className="inline-flex items-center justify-end gap-2">
          <span>{formatPct(holding.weightPct)}</span>
          <WeightBar weightPct={holding.weightPct} />
        </span>
      ),
    },
    {
      key: 'value',
      header: 'Value',
      render: (holding) => formatINR(holding.value),
    },
    {
      key: 'day',
      header: 'Day',
      render: (holding) => (
        <span className={holding.dayPct >= 0 ? 'text-gain' : 'text-loss'}>
          {deltaLabel(holding.dayPct)}
        </span>
      ),
    },
    {
      key: 'return',
      header: 'Return',
      render: (holding) => (
        <span className={holding.plPct >= 0 ? 'text-gain' : 'text-loss'}>
          {deltaLabel(holding.plPct)}
        </span>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="shrink-0" variant="secondary">
          Long-term growth <span aria-hidden="true" className="ml-1">▾</span>
        </Button>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Search symbols</span>
          <input
            aria-label="Search symbols"
            className="min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink placeholder:text-muted"
            placeholder="Search stocks, ETFs, funds"
            type="search"
          />
        </label>
        <Button className="shrink-0" onClick={openTransactionModal}>
          Add transaction
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          delta={`▲ ${formatINR(summary.todayChange.amount ?? 0)} (${formatPct(summary.todayChange.pct, false, 2)}) today`}
          icon="wallet"
          label="Total value"
          value={formatINR(summary.totalValue)}
          variant="gain"
        />
        <KpiCard
          delta={`XIRR ${formatPct(summary.xirrPct)} a year`}
          icon="trending"
          label="Total return"
          value={formatPct(summary.totalReturnPct, true)}
          variant="neutral"
        />
        <KpiCard
          delta={`▲ Nifty 50: ${summary.benchmarkSharpe.toFixed(2)}`}
          icon="activity"
          label="Sharpe ratio"
          value={summary.sharpe.toFixed(2)}
          variant="gain"
        />
        <KpiCard
          delta={`▼ Max drawdown ${formatPct(summary.maxDrawdownPct)}`}
          icon="shield"
          label="Risk score"
          value={`${summary.riskScore} / 10`}
          variant="loss"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="min-h-[322px] lg:col-span-2">
          <div className="mb-1 flex items-center justify-between gap-2">
            <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">
              Performance vs Nifty 50
            </h2>
            <SegmentedTabs
              label="Performance range"
              onChange={(nextRange) => setRange(nextRange)}
              options={performanceRanges}
              value={range}
            />
          </div>
          {performance.length > 0 ? (
            <>
              <LineChart
                ariaLabel="Portfolio performance has risen 18.4 percent, outperforming Nifty 50 by 6.5 percentage points over one year"
                data={performance}
                totalValue={summary.totalValue}
              />
              <div className="mt-1 flex flex-wrap items-center gap-5 text-xs leading-4 text-muted">
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true" className="h-0.5 w-3 bg-brand" />
                  Portfolio {formatPct(summary.totalReturnPct, true)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true" className="h-0.5 w-3 border-t-2 border-dashed border-benchmark" />
                  Nifty 50 {formatPct(performance.at(-1)!.benchmark - 100, true)}
                </span>
              </div>
            </>
          ) : (
            <EmptyState
              actionLabel="Add transaction"
              className="mt-4"
              message="Performance data will appear after you add transactions."
              onAction={openTransactionModal}
            />
          )}
        </Card>

        <Card className="flex min-h-[322px] flex-col">
          <h2 className="m-0 mb-1 text-[15px] leading-5 font-semibold text-ink">Allocation</h2>
          {allocation.length > 0 ? (
            <>
              <DonutChart data={allocation} />
              <p className="mt-2 mb-0 text-[13px] leading-4 text-loss">
                Technology is 34% of equity: above your 25% cap.
              </p>
            </>
          ) : (
            <EmptyState
              actionLabel="Add transaction"
              className="mt-4"
              message="Allocation will appear after you add transactions."
              onAction={openTransactionModal}
            />
          )}
        </Card>
      </div>

      <Card>
        <h2 className="m-0 mb-3 text-[15px] leading-5 font-semibold text-ink">Market watch</h2>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-x-4 gap-y-3 p-0">
          {marketWatch.length > 0 ? (
            marketWatch.map((quote) => (
              <li className="flex min-w-0 items-center gap-2" key={quote.symbol}>
                <InitialsAvatar initials={quote.initials} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-xs leading-4 font-medium text-ink">{quote.symbol}</p>
                  <p
                    className={`m-0 whitespace-nowrap text-xs leading-4 ${
                      quote.dayPct >= 0 ? 'text-gain' : 'text-loss'
                    }`}
                  >
                    <MarketPrice price={quote.price} symbol={quote.symbol} />{' '}
                    {deltaLabel(quote.dayPct)}
                  </p>
                </div>
                <Sparkline positive={quote.dayPct >= 0} values={quote.spark} />
              </li>
            ))
          ) : (
            <li className="col-span-full">
              <EmptyState
                actionLabel="View watchlist"
                onAction={() => navigate('/watchlist')}
                message="No market quotes are available right now."
              />
            </li>
          )}
        </ul>
      </Card>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">Top holdings</h2>
            <Link className="min-h-11 inline-flex items-center text-[13px] text-brand-ink no-underline hover:underline" to="/holdings">
              View all
            </Link>
          </div>
          {topHoldings.length > 0 ? (
            <DataTable
              columns={holdingColumns}
              label="Top five holdings"
              rowKey={(holding) => holding.symbol}
              rows={topHoldings}
            />
          ) : (
            <EmptyState
              actionLabel="Add transaction"
              message="No holdings yet. Add a transaction to get started."
              onAction={openTransactionModal}
            />
          )}
        </Card>

        <Card className="flex min-h-[230px] flex-col">
          <h2 className="m-0 mb-3 text-[15px] leading-5 font-semibold text-ink">Ask Folio AI</h2>
          <div className="mb-2 flex justify-end">
            <p className="m-0 max-w-full rounded-full bg-brand-tint px-3 py-1.5 text-xs leading-4 text-brand-ink">
              Why am I behind Nifty this month?
            </p>
          </div>
          <div className="rounded-xl border border-border bg-page p-3 text-xs leading-[18px] text-ink-2">
            Your IT holdings (TCS, INFY) lagged and explain most of the gap. Tech is 34% of your
            equity vs about 13% in the index.
            <p className="mt-1 mb-0 text-xs leading-4 text-muted">Source: risk engine, 1M attribution</p>
          </div>
          <form className="mt-auto flex items-center gap-2 pt-3" onSubmit={submitAssistantQuestion}>
            <label className="min-w-0 flex-1">
              <span className="sr-only">Ask about your portfolio</span>
              <input
                aria-label="Ask about your portfolio"
                className="min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-xs text-ink placeholder:text-muted"
                onChange={(event) => setAssistantQuestion(event.target.value)}
                placeholder="Ask about your portfolio"
                type="text"
                value={assistantQuestion}
              />
            </label>
            <Button className="px-3" disabled={!assistantQuestion.trim()} type="submit">
              Send
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
