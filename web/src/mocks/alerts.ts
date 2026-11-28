import type {
  AlertPageData,
  AlertRule,
  AlertTrigger,
  NewAlertInput,
} from '../api/types'

const initialAlerts: AlertRule[] = [
  {
    id: 'technology-concentration',
    title: 'Technology weight above 25%',
    description: 'Concentration check, in-app and email',
    status: 'Triggered',
    detail: '34%',
    enabled: true,
  },
  {
    id: 'tcs-price',
    title: 'TCS price below ₹3,700',
    description: 'Price alert, in-app',
    status: 'Watching',
    enabled: true,
  },
  {
    id: 'portfolio-drawdown',
    title: 'Portfolio drawdown worse than −15%',
    description: 'Risk limit, email',
    status: 'Watching',
    enabled: true,
  },
  {
    id: 'rebalance-drift',
    title: 'Any holding drifts 5 points from target',
    description: 'Rebalance reminder, in-app',
    status: 'Watching',
    enabled: true,
  },
]

const recentTriggers: AlertTrigger[] = [
  {
    id: 'technology-trigger',
    date: '31 Oct',
    message: 'Technology reached 34% of equity, above your 25% cap.',
  },
  {
    id: 'hdfcbank-trigger',
    date: '12 Oct',
    message: 'HDFCBANK fell below ₹1,750.',
  },
]

let alerts = initialAlerts

export function getMockAlerts(): AlertPageData {
  return { alerts, recentTriggers }
}

export function setMockAlertEnabled(id: string, enabled: boolean): AlertRule {
  const alert = alerts.find((item) => item.id === id)

  if (!alert) {
    throw new Error(`Alert "${id}" was not found.`)
  }

  const updatedAlert = { ...alert, enabled }
  alerts = alerts.map((item) => (item.id === id ? updatedAlert : item))
  return updatedAlert
}

export function addMockAlert(input: NewAlertInput): AlertRule {
  const channels = [
    input.notifyInApp ? 'in-app' : '',
    input.notifyEmail ? 'email' : '',
  ]
    .filter(Boolean)
    .join(' and ')
  const alert: AlertRule = {
    id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: `${input.type} alert for ${input.appliesTo}`,
    description: `${input.triggerWhen.trim()}, ${channels}`,
    status: 'Watching',
    enabled: true,
  }

  alerts = [alert, ...alerts]
  return alert
}
