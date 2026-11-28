import { useQuery } from '@tanstack/react-query'
import { stressTests } from '../mocks/analytics'
import { withMockDelay } from './mockDelay'

export function useStressTests(portfolioId: string) {
  return useQuery({
    queryKey: ['stress-tests', portfolioId],
    queryFn: () => withMockDelay(stressTests, 400),
  })
}
