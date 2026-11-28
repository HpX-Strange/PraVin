export type Delta = { pct: number; amount?: number }

export type Summary = {
  totalValue: number
  todayChange: Delta
  totalReturnPct: number
  xirrPct: number
  sharpe: number
  benchmarkSharpe: number
  riskScore: number
  maxDrawdownPct: number
}

export type Holding = {
  symbol: string
  name: string
  initials: string
  assetClass: 'Equity' | 'Debt' | 'Gold' | 'Cash'
  qty: number
  avgCost: number
  price: number
  value: number
  weightPct: number
  pl: number
  plPct: number
  dayPct: number
}

export type HoldingAssetClass = 'All' | Holding['assetClass']

export type Txn = {
  id: string
  date: string
  type: 'Buy' | 'Sell' | 'Dividend'
  symbol: string
  qty: number
  price: number
  fees: number
  amount: number
}

export type TransactionFilter = {
  type: 'All' | Txn['type']
  period: '90d' | 'year'
}

export type SeriesPoint = { date: string; portfolio: number; benchmark: number }
export type AllocationRow = { assetClass: string; pct: number; amount: number }
export type Quote = {
  symbol: string
  initials: string
  price: number
  dayPct: number
  spark: number[]
}
export type RiskMetrics = {
  volatility: number
  sharpe: number
  sortino: number
  beta: number
  maxDrawdown: number
  var95: number
}
export type Correlation = { labels: string[]; matrix: number[][] }
export type StressRow = {
  scenario: string
  portfolioPct: number
  benchmarkPct: number
}
export type TradeSuggestion = {
  symbol: string
  currentPct: number
  targetPct: number
  side: 'Buy' | 'Sell'
  amount: number
}
export type OptimizationStrategy = 'Maximum Sharpe' | 'Minimum volatility' | 'Hierarchical risk parity'
export type OptimizationLookback = '1 year' | '3 years' | '5 years'
export type OptimizeRequest = {
  strategy: OptimizationStrategy
  maxWeightPct: number
  lookback: OptimizationLookback
}
export type FrontierCoordinate = { x: number; y: number }
export type EfficientFrontier = {
  curvePath: string
  maxSharpe: FrontierCoordinate
  current: FrontierCoordinate
}
export type OptimizeResult = {
  frontier: EfficientFrontier
  trades: TradeSuggestion[]
}
export type BacktestStrategy =
  | 'Maximum Sharpe'
  | 'Hierarchical risk parity'
  | 'Equal weight'
export type RebalanceFrequency = 'Quarterly' | 'Monthly' | 'Yearly'
export type BacktestRequest = {
  strategy: BacktestStrategy
  rebalance: RebalanceFrequency
  startingCapital: number
  walkForward: boolean
}
export type BacktestRow = {
  strategy: string
  cagr: number
  volatility: number
  sharpe: number
  maxDrawdown: number
  finalValue: number
}
export type BacktestSeries = {
  label: string
  values: number[]
  color: string
  dashStyle?: 'solid' | 'dashed'
  strokeWidth?: number
}
export type BacktestResult = {
  series: BacktestSeries[]
  rows: BacktestRow[]
}
export type WatchRow = Quote & { name: string; rangePos: number; alert?: string }
export type AlertRule = {
  id: string
  title: string
  description: string
  status: 'Triggered' | 'Watching'
  detail?: string
  enabled: boolean
}
export type AlertTrigger = { id: string; date: string; message: string }
export type AlertPageData = { alerts: AlertRule[]; recentTriggers: AlertTrigger[] }
export type AlertType = 'Price' | 'Concentration' | 'Drawdown' | 'Rebalance drift'
export type NewAlertInput = {
  type: AlertType
  appliesTo: string
  triggerWhen: string
  notifyInApp: boolean
  notifyEmail: boolean
}
export type ChatMessage = {
  role: 'user' | 'assistant'
  text: string
  sources?: string[]
  steps?: string[]
}
