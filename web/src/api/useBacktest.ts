import { useMutation } from '@tanstack/react-query'
import { backtestResult } from '../mocks/backtest'
import { withMockDelay } from './mockDelay'
import type { BacktestRequest, BacktestResult } from './types'

function scaleResult(startingCapital: number): BacktestResult {
  const scale = startingCapital / 1_000_000

  return {
    series: backtestResult.series.map((series) => ({
      ...series,
      values: series.values.map((value) => Math.round(value * scale)),
    })),
    rows: backtestResult.rows.map((row) => ({
      ...row,
      finalValue: Math.round(row.finalValue * scale),
    })),
  }
}

export function useBacktest() {
  const mutation = useMutation({
    mutationFn: (request: BacktestRequest) =>
      withMockDelay(scaleResult(request.startingCapital), 400),
  })

  return {
    ...mutation,
    result: mutation.data ?? backtestResult,
  }
}
