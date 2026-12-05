import { useQuery } from '@tanstack/react-query'
import type { Summary } from './types'
import { summary } from '../mocks/dashboard'
import { withMockDelay } from './mockDelay'
import { apiGet } from './client'

export function useSummary(portfolioId: string) {
  return useQuery({
    queryKey: ['summary', portfolioId],
    queryFn: () =>
      import.meta.env.VITE_USE_MOCKS === 'false'
        ? apiGet<Summary>(`/v1/portfolios/${portfolioId}/summary`)
        : withMockDelay(summary, 350),
  })
}
