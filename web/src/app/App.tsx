import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from './AppShell'
import Providers from './Providers'
import DashboardPage from '../features/dashboard/DashboardPage'
import HoldingsPage from '../features/holdings/HoldingsPage'
import TransactionsPage from '../features/transactions/TransactionsPage'
import AnalyticsPage from '../features/analytics/AnalyticsPage'
import OptimizerPage from '../features/optimizer/OptimizerPage'
import BacktestPage from '../features/backtest/BacktestPage'
import WatchlistPage from '../features/watchlist/WatchlistPage'
import AlertsPage from '../features/alerts/AlertsPage'
import AssistantPage from '../features/assistant/AssistantPage'

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route element={<DashboardPage />} index />
            <Route element={<HoldingsPage />} path="holdings" />
            <Route element={<TransactionsPage />} path="transactions" />
            <Route element={<AnalyticsPage />} path="analytics" />
            <Route element={<OptimizerPage />} path="optimizer" />
            <Route element={<BacktestPage />} path="backtest" />
            <Route element={<WatchlistPage />} path="watchlist" />
            <Route element={<AlertsPage />} path="alerts" />
            <Route element={<AssistantPage />} path="assistant" />
          </Route>
        </Routes>
      </BrowserRouter>
    </Providers>
  )
}
