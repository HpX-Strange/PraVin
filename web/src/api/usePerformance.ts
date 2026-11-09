import { useQuery } from '@tanstack/react-query'
import { performance } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'

export function usePerformance(portfolioId: string, range: string) {
  return useQuery({
    queryKey: ['performance', portfolioId, range],
    queryFn: () => withMockDelay(performance, 400),
  })
}
