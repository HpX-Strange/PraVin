import { useQuery } from '@tanstack/react-query'
import { marketWatch } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'

export function useMarketWatch() {
  return useQuery({
    queryKey: ['market-watch'],
    queryFn: () => withMockDelay(marketWatch, 500),
  })
}
