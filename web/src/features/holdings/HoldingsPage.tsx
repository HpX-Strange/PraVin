import { useMemo, useState } from 'react'
import { PORTFOLIO_ID } from '../../api/config'
import { useHoldings } from '../../api/useHoldings'
import type { Holding, HoldingAssetClass } from '../../api/types'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import DataTable, { type DataTableColumn } from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import FilterPills from '../../components/ui/FilterPills'
import InitialsAvatar from '../../components/ui/InitialsAvatar'
import Skeleton from '../../components/ui/Skeleton'
import { useAddTransactionModal } from '../../components/ui/TransactionModalProvider'
import { formatINR, formatPct } from '../../lib/format'

const assetClasses: readonly HoldingAssetClass[] = ['All', 'Equity', 'Debt', 'Gold', 'Cash']

function deltaLabel(value: number): string {
  return `${value >= 0 ? '▲' : '▼'} ${formatPct(Math.abs(value))}`
}

function HoldingName({ holding }: { holding: Holding }) {
  return (
    <span className="inline-flex items-center gap-2">
      <InitialsAvatar initials={holding.initials} />
      <span className="flex flex-col">
        <span className="font-medium leading-4 text-ink">{holding.symbol}</span>
        <span className="text-xs leading-4 text-muted">{holding.name}</span>
      </span>
    </span>
  )
}

function HoldingLoading() {
  return (
    <div aria-label="Loading holdings" className="flex flex-col gap-3" role="status">
      <Skeleton className="h-11 rounded-lg" />
      <Skeleton className="h-[414px]" />
      <span className="sr-only">Loading holdings data</span>
    </div>
  )
}

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function exportHoldings(rows: Holding[]) {
  const headings = [
    'Symbol',
    'Name',
    'Asset class',
    'Qty',
    'Avg cost',
    'Price',
    'Value',
    'Weight (%)',
    'Profit / loss',
    'Profit / loss (%)',
    'Day (%)',
  ]
  const csv = [
    headings,
    ...rows.map((holding) => [
      holding.symbol,
      holding.name,
      holding.assetClass,
      holding.qty,
      holding.avgCost,
      holding.price,
      holding.value,
      holding.weightPct,
      holding.pl,
      holding.plPct,
      holding.dayPct,
    ]),
  ]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'holdings.csv'
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}

export default function HoldingsPage() {
  const [assetClass, setAssetClass] = useState<HoldingAssetClass>('All')
  const [symbolFilter, setSymbolFilter] = useState('')
  const openTransactionModal = useAddTransactionModal()
  const holdingsQuery = useHoldings(PORTFOLIO_ID, assetClass)

  const filteredHoldings = useMemo(
    () =>
      holdingsQuery.data?.filter((holding) =>
        holding.symbol.toLowerCase().includes(symbolFilter.trim().toLowerCase()),
      ),
    [holdingsQuery.data, symbolFilter],
  )

  if (holdingsQuery.isPending) {
    return <HoldingLoading />
  }

  if (holdingsQuery.isError) {
    return (
      <Card>
        <ErrorState
          message="Holdings could not be loaded."
          onRetry={() => void holdingsQuery.refetch()}
        />
      </Card>
    )
  }

  const columns: DataTableColumn<Holding>[] = [
    {
      key: 'holding',
      header: 'Holding',
      align: 'left',
      render: (holding) => <HoldingName holding={holding} />,
    },
    {
      key: 'qty',
      header: 'Qty',
      render: (holding) => new Intl.NumberFormat('en-IN').format(holding.qty),
    },
    {
      key: 'avg-cost',
      header: 'Avg cost',
      render: (holding) => formatINR(holding.avgCost, 0),
    },
    {
      key: 'price',
      header: 'Price',
      render: (holding) => formatINR(holding.price, 0),
    },
    {
      key: 'value',
      header: 'Value',
      render: (holding) => formatINR(holding.value),
    },
    {
      key: 'weight',
      header: 'Weight',
      render: (holding) => formatPct(holding.weightPct),
    },
    {
      key: 'profit-loss',
      header: 'Profit / loss',
      render: (holding) => (
        <span className={holding.pl >= 0 ? 'text-gain' : 'text-loss'}>
          {holding.pl >= 0 ? '▲' : '▼'} {formatINR(Math.abs(holding.pl))} (
          {formatPct(Math.abs(holding.plPct))})
        </span>
      ),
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
  ]

  return (
    <div className="flex flex-col gap-4">
      <header className="flex min-h-11 items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
            Holdings
          </h1>
          <p className="mt-1 mb-0 text-sm leading-5 text-muted">
            Every position, computed from your transactions.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            className="min-h-[44px]"
            onClick={() => exportHoldings(filteredHoldings ?? [])}
            variant="secondary"
          >
            Export CSV
          </Button>
          <Button className="shrink-0" onClick={openTransactionModal}>
            Add transaction
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills
          label="Filter by asset class"
          onChange={setAssetClass}
          options={assetClasses}
          value={assetClass}
        />
        <label className="w-full sm:w-[220px]">
          <span className="sr-only">Filter holdings</span>
          <input
            aria-label="Filter holdings"
            className="min-h-[44px] w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink placeholder:text-muted"
            onChange={(event) => setSymbolFilter(event.target.value)}
            placeholder="Filter by symbol"
            type="search"
            value={symbolFilter}
          />
        </label>
      </div>

      <Card className="overflow-hidden" padding={16}>
        {filteredHoldings && filteredHoldings.length > 0 ? (
          <DataTable
            columns={columns}
            label="Holdings"
            rowKey={(holding) => holding.symbol}
            rows={filteredHoldings}
          />
        ) : (
          <EmptyState
            actionLabel={symbolFilter || assetClass !== 'All' ? 'Clear filters' : 'Add transaction'}
            className="py-3"
            message={
              symbolFilter
                ? 'No holdings match this symbol.'
                : 'No holdings in this asset class yet.'
            }
            onAction={() => {
              if (symbolFilter || assetClass !== 'All') {
                setSymbolFilter('')
                setAssetClass('All')
              } else {
                openTransactionModal()
              }
            }}
          />
        )}
        <p className="mt-3 mb-0 border-t border-divider pt-3 text-xs leading-4 text-muted">
          Showing 6 largest positions. Edit a position by adding a transaction.
        </p>
      </Card>
    </div>
  )
}
