import { useQuery } from '@tanstack/react-query'
import { holdings } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'

export function useHoldings(portfolioId: string) {
  return useQuery({
    queryKey: ['holdings', portfolioId],
    queryFn: () => withMockDelay(holdings, 550),
  })
}
