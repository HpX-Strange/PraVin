import type { Txn } from '../api/types'

export const initialTransactions: Txn[] = [
  {
    id: 'txn-2026-10-28-niftybees',
    date: '2026-10-28',
    type: 'Buy',
    symbol: 'NIFTYBEES',
    qty: 20,
    price: 268,
    fees: 12.4,
    amount: -5_372.4,
  },
  {
    id: 'txn-2026-10-21-infy',
    date: '2026-10-21',
    type: 'Dividend',
    symbol: 'INFY',
    qty: 50,
    price: 21,
    fees: 0,
    amount: 1_050,
  },
  {
    id: 'txn-2026-10-14-tcs',
    date: '2026-10-14',
    type: 'Sell',
    symbol: 'TCS',
    qty: 5,
    price: 3_845,
    fees: 46.2,
    amount: 19_178.8,
  },
  {
    id: 'txn-2026-10-07-reliance',
    date: '2026-10-07',
    type: 'Buy',
    symbol: 'RELIANCE',
    qty: 10,
    price: 2_890,
    fees: 43.4,
    amount: -28_943.4,
  },
  {
    id: 'txn-2026-09-30-goldbees',
    date: '2026-09-30',
    type: 'Buy',
    symbol: 'GOLDBEES',
    qty: 250,
    price: 78.4,
    fees: 29.4,
    amount: -19_629.4,
  },
  {
    id: 'txn-2026-09-18-hdfcbank',
    date: '2026-09-18',
    type: 'Dividend',
    symbol: 'HDFCBANK',
    qty: 60,
    price: 19.5,
    fees: 0,
    amount: 1_170,
  },
]

const transactionsByPortfolio = new Map<string, Txn[]>()

export function getMockTransactions(portfolioId: string): Txn[] {
  const portfolioTransactions = transactionsByPortfolio.get(portfolioId)
  if (portfolioTransactions) {
    return portfolioTransactions
  }

  const initialData = initialTransactions.map((transaction) => ({ ...transaction }))
  transactionsByPortfolio.set(portfolioId, initialData)
  return initialData
}

export function addMockTransaction(portfolioId: string, transaction: Txn): Txn {
  const transactions = getMockTransactions(portfolioId)
  const updatedTransactions = [...transactions, transaction].sort((left, right) =>
    right.date.localeCompare(left.date),
  )
  transactionsByPortfolio.set(portfolioId, updatedTransactions)
  return transaction
}
