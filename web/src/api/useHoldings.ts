import { useQuery } from '@tanstack/react-query'
import type { HoldingAssetClass } from './types'
import { holdings } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'

export function useHoldings(portfolioId: string, assetClass: HoldingAssetClass = 'All') {
  return useQuery({
    queryKey: ['holdings', portfolioId],
    queryFn: () => withMockDelay(holdings, 550),
    select: (data) =>
      assetClass === 'All'
        ? data
        : data.filter((holding) => holding.assetClass === assetClass),
  })
}
