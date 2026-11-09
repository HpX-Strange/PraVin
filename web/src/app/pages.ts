export type PageId =
  | 'dashboard'
  | 'holdings'
  | 'transactions'
  | 'analytics'
  | 'optimizer'
  | 'backtest'
  | 'watchlist'
  | 'alerts'
  | 'assistant'

export const pages: Record<PageId, { title: string; subtitle?: string }> = {
  dashboard: { title: 'Dashboard' },
  holdings: {
    title: 'Holdings',
    subtitle: 'Every position, computed from your transactions.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'The ledger your holdings and returns are built from.',
  },
  analytics: {
    title: 'Analytics',
    subtitle: 'Risk, drawdown and diversification, explained.',
  },
  optimizer: {
    title: 'Optimizer',
    subtitle:
      'Find a better risk and return balance, then review the trades before you act.',
  },
  backtest: {
    title: 'Backtest',
    subtitle: 'Test a strategy on past data, with out-of-sample checks.',
  },
  watchlist: {
    title: 'Watchlist',
    subtitle: 'Track stocks you do not own yet.',
  },
  alerts: {
    title: 'Alerts',
    subtitle: 'Get told when something needs your attention.',
  },
  assistant: {
    title: 'AI assistant',
    subtitle:
      'Ask questions in plain language. Every number comes from the analytics engine.',
  },
}
