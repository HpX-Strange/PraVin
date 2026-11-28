import { useQuery } from '@tanstack/react-query'
import { correlation } from '../mocks/analytics'
import { withMockDelay } from './mockDelay'

export function useCorrelation(portfolioId: string) {
  return useQuery({
    queryKey: ['correlation', portfolioId],
    queryFn: () => withMockDelay(correlation, 400),
  })
}
