import { useQuery } from '@tanstack/react-query'
import type { Holding, HoldingAssetClass } from './types'
import { holdings } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'
import { apiGet } from './client'

export function useHoldings(portfolioId: string, assetClass: HoldingAssetClass = 'All') {
  return useQuery({
    queryKey: ['holdings', portfolioId],
    queryFn: () =>
      import.meta.env.VITE_USE_MOCKS === 'false'
        ? apiGet<Holding[]>(`/v1/portfolios/${portfolioId}/holdings`)
        : withMockDelay(holdings, 550),
    select: (data) =>
      assetClass === 'All'
        ? data
        : data.filter((holding) => holding.assetClass === assetClass),
  })
}
