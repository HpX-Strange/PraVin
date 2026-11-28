import { useState } from 'react'
import type { DataTableColumn } from '../../components/ui/DataTable'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import DataTable from '../../components/ui/DataTable'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import FilterPills from '../../components/ui/FilterPills'
import Skeleton from '../../components/ui/Skeleton'
import StatTile from '../../components/ui/StatTile'
import { useAddTransactionModal } from '../../components/ui/TransactionModalProvider'
import { useTransactions } from '../../api/useTransactions'
import type { TransactionFilter, Txn } from '../../api/types'
import { formatDate, formatINR } from '../../lib/format'

const portfolioId = 'long-term-growth'
const transactionTypes: readonly TransactionFilter['type'][] = ['All', 'Buy', 'Sell', 'Dividend']

function transactionChipVariant(type: Txn['type']): 'buy' | 'sell' | 'neutral' {
  if (type === 'Buy') {
    return 'buy'
  }
  if (type === 'Sell') {
    return 'sell'
  }
  return 'neutral'
}

function TransactionsLoading() {
  return (
    <div aria-label="Loading transactions" className="flex flex-col gap-4" role="status">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton className="h-20" key={index} />
        ))}
      </div>
      <Skeleton className="h-11 rounded-lg" />
      <Skeleton className="h-[324px]" />
      <span className="sr-only">Loading transactions data</span>
    </div>
  )
}

export default function TransactionsPage() {
  const [type, setType] = useState<TransactionFilter['type']>('All')
  const [period, setPeriod] = useState<TransactionFilter['period']>('90d')
  const openTransactionModal = useAddTransactionModal()
  const transactionsQuery = useTransactions(portfolioId, { type, period })

  const columns: DataTableColumn<Txn>[] = [
    {
      key: 'date',
      header: 'Date',
      align: 'left',
      render: (transaction) => formatDate(transaction.date),
    },
    {
      key: 'type',
      header: 'Type',
      align: 'center',
      render: (transaction) => (
        <Chip variant={transactionChipVariant(transaction.type)}>{transaction.type}</Chip>
      ),
    },
    {
      key: 'symbol',
      header: 'Symbol',
      align: 'center',
      render: (transaction) => transaction.symbol,
    },
    {
      key: 'qty',
      header: 'Qty',
      align: 'center',
      render: (transaction) => new Intl.NumberFormat('en-IN').format(transaction.qty),
    },
    {
      key: 'price',
      header: 'Price',
      render: (transaction) => formatINR(transaction.price, 2),
    },
    {
      key: 'fees',
      header: 'Fees',
      render: (transaction) => formatINR(transaction.fees, 2),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (transaction) =>
        transaction.amount > 0
          ? `+${formatINR(transaction.amount, 2)}`
          : formatINR(transaction.amount, 2),
    },
  ]

  if (transactionsQuery.isPending) {
    return <TransactionsLoading />
  }

  if (transactionsQuery.isError) {
    return (
      <Card>
        <ErrorState
          message="Transactions could not be loaded."
          onRetry={() => void transactionsQuery.refetch()}
        />
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex min-h-11 flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
        <div>
          <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
            Transactions
          </h1>
          <p className="mt-1 mb-0 text-sm leading-5 text-muted">
            The ledger your holdings and returns are built from.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button className="min-h-[44px]" variant="secondary">
            Import CSV
          </Button>
          <Button className="min-h-[44px]" onClick={openTransactionModal}>
            Add transaction
          </Button>
        </div>
      </header>

      <section aria-label="Transaction summary" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatTile label="Dividends received" note="Last 6 transactions" value={formatINR(2_220)} />
        <StatTile label="Fees paid" note="Brokerage and charges" value={formatINR(131.4, 2)} />
        <StatTile
          label="Realized profit (Oct)"
          note="After fees, TCS sale"
          value={`+${formatINR(1_604)}`}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterPills
          label="Filter transactions by type"
          onChange={setType}
          options={transactionTypes}
          value={type}
        />
        <label className="flex min-h-11 items-center gap-2 text-sm text-muted">
          Period
          <select
            aria-label="Transaction period"
            className="min-h-11 rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
            onChange={(event) => {
              const nextPeriod = event.currentTarget.value
              if (nextPeriod === '90d' || nextPeriod === 'year') {
                setPeriod(nextPeriod)
              }
            }}
            value={period}
          >
            <option value="90d">Last 90 days</option>
            <option value="year">This year</option>
          </select>
        </label>
      </div>

      <Card className="overflow-hidden" padding={14}>
        {transactionsQuery.data.length > 0 ? (
          <DataTable
            columns={columns}
            label="Transactions"
            rowKey={(transaction) => transaction.id}
            rows={transactionsQuery.data}
          />
        ) : (
          <EmptyState
            actionLabel="Add transaction"
            className="py-3"
            message="No transactions match these filters."
            onAction={openTransactionModal}
          />
        )}
        {transactionsQuery.data.length > 0 && (
          <p className="mt-3 mb-0 border-t border-divider pt-3 text-xs leading-4 text-muted">
            Holdings are derived from this ledger. To fix a mistake, add a correcting entry.
          </p>
        )}
      </Card>
    </div>
  )
}
