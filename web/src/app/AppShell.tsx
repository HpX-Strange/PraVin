import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import TransactionModalProvider from '../components/ui/TransactionModalProvider'

const navigation = [
  { label: 'Dashboard', to: '/', end: true },
  { label: 'Holdings', to: '/holdings' },
  { label: 'Transactions', to: '/transactions' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'Optimizer', to: '/optimizer' },
  { label: 'Backtest', to: '/backtest' },
  { label: 'Watchlist', to: '/watchlist' },
  { label: 'Alerts', to: '/alerts' },
  { label: 'AI assistant', to: '/assistant' },
]

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="mx-auto flex min-h-screen max-w-[1280px] flex-col bg-page lg:flex-row">
      <aside className="shrink-0 border-b border-border bg-card px-3 py-3 lg:w-[208px] lg:border-r lg:border-b-0 lg:py-5">
        <div className="flex min-h-11 items-center justify-between px-[10px] pb-3 lg:pb-4">
          <span className="text-lg leading-6 font-semibold text-ink">Folio</span>
          <button
            aria-controls="main-navigation"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="min-h-11 min-w-11 rounded-lg text-sm font-medium text-ink-2 hover:bg-divider lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            Menu
          </button>
        </div>
        <nav
          aria-label="Main"
          className={`${menuOpen ? 'flex' : 'hidden'} flex-col gap-0.5 lg:flex`}
          id="main-navigation"
        >
          {navigation.map(({ end, label, to }) => (
            <NavLink
              className={({ isActive }) =>
                `flex min-h-11 items-center rounded-lg px-[10px] py-[9px] text-sm no-underline transition-colors ${
                  isActive
                    ? 'bg-brand-tint font-medium text-brand-ink'
                    : 'text-ink-2 hover:bg-page'
                }`
              }
              end={end}
              key={to}
              onClick={() => setMenuOpen(false)}
              to={to}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-5" id="main-content">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4">
          <TransactionModalProvider>
            <Outlet />
          </TransactionModalProvider>
          <footer className="text-xs leading-4 text-muted">
            Sample data. Educational tool, not investment advice.
          </footer>
        </div>
      </main>
    </div>
  )
}
