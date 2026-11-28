import type { WatchRow } from '../api/types'

const initialWatchlist: WatchRow[] = [
  {
    symbol: 'ITC',
    name: 'ITC Ltd',
    initials: 'IT',
    price: 468,
    dayPct: 0.8,
    rangePos: 62,
    spark: [32, 35, 33, 39, 38, 42, 44],
  },
  {
    symbol: 'LT',
    name: 'Larsen and Toubro',
    initials: 'LT',
    price: 3_640,
    dayPct: 1.2,
    rangePos: 74,
    spark: [25, 28, 27, 35, 32, 39, 42],
    alert: 'Below ₹3,500',
  },
  {
    symbol: 'ICICIBANK',
    name: 'ICICI Bank',
    initials: 'IC',
    price: 1_310,
    dayPct: -0.3,
    rangePos: 55,
    spark: [33, 37, 34, 39, 37, 43, 41],
  },
  {
    symbol: 'MARUTI',
    name: 'Maruti Suzuki',
    initials: 'MA',
    price: 12_480,
    dayPct: -0.9,
    rangePos: 38,
    spark: [41, 38, 40, 35, 37, 32, 34],
  },
  {
    symbol: 'SBIN',
    name: 'State Bank of India',
    initials: 'SB',
    price: 812,
    dayPct: 0.5,
    rangePos: 81,
    spark: [22, 26, 24, 31, 29, 36, 39],
    alert: 'Above ₹850',
  },
]

let watchlist = initialWatchlist

export function getMockWatchlist(): WatchRow[] {
  return watchlist
}

export function addMockWatchlistSymbol(input: string): WatchRow | null {
  const symbol = input.trim().toUpperCase()

  if (!symbol || watchlist.some((row) => row.symbol.toUpperCase() === symbol)) {
    return null
  }

  const row: WatchRow = {
    symbol,
    name: 'Quote unavailable',
    initials: symbol.slice(0, 2),
    price: 0,
    dayPct: 0,
    rangePos: 0,
    spark: [0, 0, 0, 0, 0, 0, 0],
  }

  watchlist = [...watchlist, row]

  return row
}
