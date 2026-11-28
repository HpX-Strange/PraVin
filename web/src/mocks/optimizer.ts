import type { OptimizeResult } from '../api/types'

export const optimizerResult: OptimizeResult = {
  frontier: {
    curvePath: 'M60 220C100 130 180 80 300 62S470 44 520 42',
    maxSharpe: { x: 300, y: 62 },
    current: { x: 330, y: 150 },
  },
  trades: [
    { symbol: 'TCS', currentPct: 7.7, targetPct: 5, side: 'Sell', amount: 33_700 },
    { symbol: 'INFY', currentPct: 7.6, targetPct: 5, side: 'Sell', amount: 32_500 },
    { symbol: 'NIFTYBEES', currentPct: 6.4, targetPct: 10, side: 'Buy', amount: 44_900 },
    { symbol: 'Gold ETF', currentPct: 8, targetPct: 12, side: 'Buy', amount: 49_900 },
  ],
}
