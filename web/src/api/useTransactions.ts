import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { TransactionFilter, Txn } from './types'
import { withMockDelay } from './mockDelay'
import { addMockTransaction, getMockTransactions } from '../mocks/transactions'

export function useTransactions(portfolioId: string, filter: TransactionFilter) {
  return useQuery({
    queryKey: ['transactions', portfolioId],
    queryFn: () => withMockDelay(getMockTransactions(portfolioId), 400),
    select: (transactions) => {
      const now = new Date()
      const cutoff = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
      cutoff.setUTCDate(cutoff.getUTCDate() - 90)
      const cutoffDate = cutoff.toISOString().slice(0, 10)

      return transactions.filter((transaction) => {
        const matchesType = filter.type === 'All' || transaction.type === filter.type
        const matchesPeriod =
          filter.period === 'year'
            ? Number(transaction.date.slice(0, 4)) === now.getUTCFullYear()
            : transaction.date >= cutoffDate

        return matchesType && matchesPeriod
      })
    },
  })
}

export function useAddTransaction() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ portfolioId, transaction }: { portfolioId: string; transaction: Txn }) =>
      withMockDelay(null, 250).then(() => addMockTransaction(portfolioId, transaction)),
    onSuccess: (_transaction, { portfolioId }) =>
      queryClient.invalidateQueries({ queryKey: ['transactions', portfolioId] }),
  })
}
