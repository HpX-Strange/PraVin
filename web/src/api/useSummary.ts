import { useQuery } from '@tanstack/react-query'
import { summary } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'

export function useSummary(portfolioId: string) {
  return useQuery({
    queryKey: ['summary', portfolioId],
    queryFn: () => withMockDelay(summary, 350),
  })
}
