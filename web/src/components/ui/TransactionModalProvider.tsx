import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import TransactionModal from './TransactionModal'

const TransactionModalContext = createContext<(() => void) | null>(null)

export function useAddTransactionModal() {
  const openModal = useContext(TransactionModalContext)
  if (!openModal) {
    throw new Error('useAddTransactionModal must be used inside TransactionModalProvider')
  }
  return openModal
}

type TransactionModalProviderProps = {
  children: ReactNode
}

export default function TransactionModalProvider({ children }: TransactionModalProviderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const openModal = useCallback(() => setIsOpen(true), [])
  const closeModal = useCallback(() => setIsOpen(false), [])

  return (
    <TransactionModalContext.Provider value={openModal}>
      {children}
      {isOpen && <TransactionModal onClose={closeModal} />}
    </TransactionModalContext.Provider>
  )
}
