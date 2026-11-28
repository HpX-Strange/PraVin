import { useQuery } from '@tanstack/react-query'
import { riskMetrics } from '../mocks/analytics'
import { withMockDelay } from './mockDelay'

export type RiskRange = '1Y' | '3Y' | '5Y'

export function useRiskMetrics(portfolioId: string, range: RiskRange) {
  return useQuery({
    queryKey: ['risk-metrics', portfolioId, range],
    queryFn: () => withMockDelay(riskMetrics, 400),
  })
}
