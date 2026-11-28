import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { addMockWatchlistSymbol, getMockWatchlist } from '../mocks/watchlist'
import type { WatchRow } from './types'
import { withMockDelay } from './mockDelay'

const watchlistQueryKey = ['watchlist']

export function useWatchlist() {
  return useQuery({
    queryKey: watchlistQueryKey,
    queryFn: () => withMockDelay(getMockWatchlist(), 350),
  })
}

export function useAddWatchlistSymbol() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (symbol: string) =>
      withMockDelay(null, 250).then(() => addMockWatchlistSymbol(symbol)),
    onSuccess: (row) => {
      if (row) {
        queryClient.setQueryData<WatchRow[]>(watchlistQueryKey, (rows = []) => [...rows, row])
      }
    },
  })
}
