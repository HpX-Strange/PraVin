import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAddWatchlistSymbol, useWatchlist } from '../../api/useWatchlist'
import type { WatchRow } from '../../api/types'
import RangeBar from '../../components/charts/RangeBar'
import Sparkline from '../../components/charts/Sparkline'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import InitialsAvatar from '../../components/ui/InitialsAvatar'
import Skeleton from '../../components/ui/Skeleton'
import { formatINR, formatPct } from '../../lib/format'

function deltaLabel(value: number): string {
  return `${value >= 0 ? '▲' : '▼'} ${formatPct(Math.abs(value))}`
}

function WatchlistLoading() {
  return (
    <div aria-label="Loading watchlist" className="flex flex-col gap-4" role="status">
      <Skeleton className="h-11 rounded-lg" />
      <Skeleton className="h-[390px]" />
      <span className="sr-only">Loading watchlist data</span>
    </div>
  )
}

function WatchlistTable({
  onAlertClick,
  rows,
}: {
  onAlertClick: () => void
  rows: WatchRow[]
}) {
  return (
    <div className="w-full min-w-0 max-w-full overflow-x-auto">
      <table
        aria-label="Watchlist"
        className="w-full min-w-[880px] border-collapse text-[13px] leading-5"
      >
        <colgroup>
          <col className="w-[30%]" />
          <col className="w-[11%]" />
          <col className="w-[10%]" />
          <col className="w-[22%]" />
          <col className="w-[12%]" />
          <col className="w-[15%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-divider text-[12px] leading-4 text-muted">
            <th className="whitespace-nowrap pb-[23px] text-left font-normal" scope="col">
              Symbol
            </th>
            <th className="whitespace-nowrap pb-[23px] text-right font-normal" scope="col">
              Price
            </th>
            <th className="whitespace-nowrap pb-[23px] text-right font-normal" scope="col">
              Day
            </th>
            <th className="whitespace-nowrap pb-[23px] text-center font-normal" scope="col">
              52-week range
            </th>
            <th className="whitespace-nowrap pb-[23px] text-center font-normal" scope="col">
              1M trend
            </th>
            <th className="whitespace-nowrap pb-[23px] text-right font-normal" scope="col">
              Alert
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const positiveTrend = row.spark[row.spark.length - 1] >= row.spark[0]

            return (
              <tr className="border-b border-divider last:border-b-0" key={row.symbol}>
                <td className="whitespace-nowrap py-[10px] text-left">
                  <span className="inline-flex items-center gap-2">
                    <InitialsAvatar initials={row.initials} size={32} />
                    <span className="flex flex-col">
                      <span className="font-medium leading-4 text-ink">{row.symbol}</span>
                      <span className="text-xs leading-4 text-muted">{row.name}</span>
                    </span>
                  </span>
                </td>
                <td className="whitespace-nowrap py-[10px] text-right text-ink">
                  {row.price ? formatINR(row.price, 0) : '—'}
                </td>
                <td className="whitespace-nowrap py-[10px] text-right">
                  {row.price ? (
                    <span className={row.dayPct >= 0 ? 'text-gain' : 'text-loss'}>
                      {deltaLabel(row.dayPct)}
                    </span>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="py-[10px] text-center">
                  {row.price ? (
                    <RangeBar position={row.rangePos} />
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="py-[10px]">
                  <span className="flex justify-center">
                    {row.price ? (
                      <Sparkline positive={positiveTrend} values={row.spark} />
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </span>
                </td>
                <td className="py-[10px] text-right">
                  <Button
                    aria-label={`${row.alert ?? 'Set alert'} for ${row.symbol}`}
                    className="min-h-[44px] whitespace-nowrap px-3 text-[12px]"
                    onClick={onAlertClick}
                    variant="secondary"
                  >
                    {row.alert ?? 'Set alert'}
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function WatchlistPage() {
  const [symbol, setSymbol] = useState('')
  const navigate = useNavigate()
  const watchlistQuery = useWatchlist()
  const addSymbolMutation = useAddWatchlistSymbol()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedSymbol = symbol.trim()

    if (!trimmedSymbol || addSymbolMutation.isPending) {
      return
    }

    addSymbolMutation.mutate(trimmedSymbol, {
      onSuccess: (row) => {
        if (row) {
          setSymbol('')
        }
      },
    })
  }

  if (watchlistQuery.isPending) {
    return <WatchlistLoading />
  }

  if (watchlistQuery.isError) {
    return (
      <Card>
        <ErrorState
          message="Watchlist could not be loaded."
          onRetry={() => void watchlistQuery.refetch()}
        />
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4 lg:mt-[6px]">
      <header className="flex min-h-11 flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
            Watchlist
          </h1>
          <p className="mt-1 mb-0 text-sm leading-5 text-muted">
            Track stocks you do not own yet.
          </p>
        </div>
        <form className="flex w-full items-center gap-2 sm:w-auto" onSubmit={handleSubmit}>
          <label className="min-w-0 flex-1 sm:w-[220px] sm:flex-none">
            <span className="sr-only">Add a symbol</span>
            <input
              aria-label="Add a symbol"
              className="min-h-[44px] w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink placeholder:text-muted"
              id="watchlist-add-symbol"
              onChange={(event) => setSymbol(event.target.value)}
              placeholder="Add a symbol"
              type="text"
              value={symbol}
            />
          </label>
          <Button
            className="shrink-0"
            disabled={addSymbolMutation.isPending}
            type="submit"
          >
            Add
          </Button>
        </form>
      </header>

      {addSymbolMutation.isError && (
        <ErrorState
          message="The symbol could not be added."
          onRetry={() => {
            if (addSymbolMutation.variables) {
              addSymbolMutation.mutate(addSymbolMutation.variables)
            }
          }}
        />
      )}

      <Card className="overflow-hidden" padding={16}>
        {watchlistQuery.data.length > 0 ? (
          <WatchlistTable
            onAlertClick={() => navigate('/alerts')}
            rows={watchlistQuery.data}
          />
        ) : (
          <EmptyState
            actionLabel="Add a symbol"
            className="py-3"
            message="Your watchlist is empty."
            onAction={() => document.getElementById('watchlist-add-symbol')?.focus()}
          />
        )}
      </Card>
    </div>
  )
}
