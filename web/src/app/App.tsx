import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from './AppShell'
import EmptyPage from './EmptyPage'
import Providers from './Providers'
import DashboardPage from '../features/dashboard/DashboardPage'

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route element={<DashboardPage />} index />
            <Route element={<EmptyPage page="holdings" />} path="holdings" />
            <Route element={<EmptyPage page="transactions" />} path="transactions" />
            <Route element={<EmptyPage page="analytics" />} path="analytics" />
            <Route element={<EmptyPage page="optimizer" />} path="optimizer" />
            <Route element={<EmptyPage page="backtest" />} path="backtest" />
            <Route element={<EmptyPage page="watchlist" />} path="watchlist" />
            <Route element={<EmptyPage page="alerts" />} path="alerts" />
            <Route element={<EmptyPage page="assistant" />} path="assistant" />
          </Route>
        </Routes>
      </BrowserRouter>
    </Providers>
  )
}
