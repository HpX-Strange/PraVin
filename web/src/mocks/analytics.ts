import type { Correlation, RiskMetrics, StressRow } from '../api/types'

export const riskMetrics: RiskMetrics = {
  volatility: 14.8,
  sharpe: 1.12,
  sortino: 1.58,
  beta: 0.94,
  maxDrawdown: -14.6,
  var95: -1.7,
}

export const correlation: Correlation = {
  labels: ['RE', 'HD', 'TC', 'IN', 'GO'],
  matrix: [
    [1, 0.52, 0.31, 0.29, -0.04],
    [0.52, 1, 0.38, 0.35, -0.08],
    [0.31, 0.38, 1, 0.81, -0.02],
    [0.29, 0.35, 0.81, 1, 0.01],
    [-0.04, -0.08, -0.02, 0.01, 1],
  ],
}

export const stressTests: StressRow[] = [
  {
    scenario: '2008 financial crisis replay',
    portfolioPct: -31.4,
    benchmarkPct: -52,
  },
  {
    scenario: 'COVID crash (Feb to Mar 2020)',
    portfolioPct: -24.8,
    benchmarkPct: -38.1,
  },
  {
    scenario: 'Interest rates up 2 points',
    portfolioPct: -6.4,
    benchmarkPct: -4.9,
  },
]
