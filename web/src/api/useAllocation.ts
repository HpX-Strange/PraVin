import { useQuery } from '@tanstack/react-query'
import { allocation } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'

export function useAllocation(portfolioId: string) {
  return useQuery({
    queryKey: ['allocation', portfolioId],
    queryFn: () => withMockDelay(allocation, 450),
  })
}
