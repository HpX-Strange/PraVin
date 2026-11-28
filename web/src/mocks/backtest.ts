import type { BacktestResult } from '../api/types'

export const backtestResult: BacktestResult = {
  series: [
    {
      label: 'Maximum Sharpe',
      values: [1_000_000, 1_080_000, 1_180_000, 1_520_000, 1_420_000, 1_930_000, 2_280_000, 2_675_000],
      color: 'var(--brand)',
      strokeWidth: 2.5,
    },
    {
      label: 'Equal weight',
      values: [1_000_000, 1_050_000, 1_120_000, 1_440_000, 1_290_000, 1_780_000, 2_050_000, 2_412_000],
      color: 'var(--sky)',
      strokeWidth: 2,
    },
    {
      label: 'Nifty 50',
      values: [1_000_000, 1_060_000, 870_000, 1_120_000, 1_160_000, 1_500_000, 1_780_000, 2_197_000],
      color: 'var(--benchmark)',
      dashStyle: 'dashed',
      strokeWidth: 2,
    },
  ],
  rows: [
    {
      strategy: 'Maximum Sharpe',
      cagr: 15.1,
      volatility: 9.8,
      sharpe: 0.93,
      maxDrawdown: -17.8,
      finalValue: 2_675_000,
    },
    {
      strategy: 'Hierarchical risk parity',
      cagr: 12.8,
      volatility: 8.9,
      sharpe: 0.76,
      maxDrawdown: -14.1,
      finalValue: 2_323_000,
    },
    {
      strategy: 'Equal weight',
      cagr: 13.4,
      volatility: 10.6,
      sharpe: 0.7,
      maxDrawdown: -19.4,
      finalValue: 2_412_000,
    },
    {
      strategy: 'Nifty 50',
      cagr: 11.9,
      volatility: 16.2,
      sharpe: 0.36,
      maxDrawdown: -38.1,
      finalValue: 2_197_000,
    },
  ],
}
