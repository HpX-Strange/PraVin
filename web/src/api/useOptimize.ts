import { useMutation } from '@tanstack/react-query'
import { optimizerResult } from '../mocks/optimizer'
import { withMockDelay } from './mockDelay'
import type { OptimizeRequest } from './types'

export function useOptimize() {
  const mutation = useMutation({
    mutationFn: (_request: OptimizeRequest) => withMockDelay(optimizerResult, 400),
  })

  return {
    ...mutation,
    result: mutation.data ?? optimizerResult,
  }
}
