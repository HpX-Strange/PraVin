import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import type { Txn } from '../../api/types'
import { useAddTransaction } from '../../api/useTransactions'
import Button from './Button'
import ErrorState from './ErrorState'

type TransactionModalProps = {
  onClose: () => void
}

const portfolioId = 'long-term-growth'

function localDateValue(): string {
  const now = new Date()
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 10)
}

function isTransactionType(value: FormDataEntryValue | null): value is Txn['type'] {
  return value === 'Buy' || value === 'Sell' || value === 'Dividend'
}

export default function TransactionModal({ onClose }: TransactionModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const symbolRef = useRef<HTMLInputElement>(null)
  const [validationError, setValidationError] = useState('')
  const mutation = useAddTransaction()

  useEffect(() => {
    const previousFocus = document.activeElement
    symbolRef.current?.focus()

    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    const focusableElements = dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    const firstElement = focusableElements?.item(0)
    const lastElement = focusableElements?.item((focusableElements.length ?? 1) - 1)

    if (event.shiftKey && document.activeElement === firstElement) {
      event.preventDefault()
      lastElement?.focus()
    } else if (!event.shiftKey && document.activeElement === lastElement) {
      event.preventDefault()
      firstElement?.focus()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError('')

    const formData = new FormData(event.currentTarget)
    const type = formData.get('type')
    const symbol = String(formData.get('symbol') ?? '').trim().toUpperCase()
    const date = String(formData.get('date') ?? '')
    const qty = Number(formData.get('quantity'))
    const price = Number(formData.get('price'))
    const fees = Number(formData.get('fees'))

    if (!isTransactionType(type)) {
      setValidationError('Choose a transaction type.')
      return
    }

    if (!symbol || !date || !Number.isFinite(qty) || qty <= 0 ||
      !Number.isFinite(price) || price <= 0 || !Number.isFinite(fees) || fees < 0
    ) {
      setValidationError('Enter a symbol, date, positive quantity and price, and non-negative fees.')
      return
    }

    const grossAmount = qty * price
    const amount = type === 'Buy' ? -(grossAmount + fees) : grossAmount - fees
    const transaction: Txn = {
      id: crypto.randomUUID(),
      date,
      type,
      symbol,
      qty,
      price,
      fees,
      amount,
    }

    mutation.mutate(
      { portfolioId, transaction },
      { onSuccess: onClose },
    )
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <div
        aria-labelledby="transaction-modal-title"
        aria-modal="true"
        className="w-full max-w-[480px] rounded-xl border border-border bg-card p-5 shadow-xl"
        onKeyDown={handleKeyDown}
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="m-0 text-lg leading-6 font-semibold text-ink" id="transaction-modal-title">
              Add transaction
            </h2>
            <p className="mt-1 mb-0 text-sm leading-5 text-muted">
              Add an entry to your portfolio ledger.
            </p>
          </div>
          <Button aria-label="Close dialog" className="min-w-11 px-3" onClick={onClose} variant="secondary">
            ×
          </Button>
        </div>

        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1 text-xs leading-4 text-muted">
            Type
            <select
              className="min-h-11 rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
              defaultValue="Buy"
              name="type"
              required
            >
              <option>Buy</option>
              <option>Sell</option>
              <option>Dividend</option>
            </select>
          </label>

          <label className="flex flex-col gap-1 text-xs leading-4 text-muted">
            Symbol
            <input
              autoComplete="off"
              className="min-h-11 rounded-lg border border-input-border bg-card px-3 text-sm text-ink uppercase"
              maxLength={20}
              name="symbol"
              ref={symbolRef}
              required
            />
          </label>

          <label className="flex flex-col gap-1 text-xs leading-4 text-muted">
            Date
            <input
              className="min-h-11 rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
              defaultValue={localDateValue()}
              name="date"
              required
              type="date"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs leading-4 text-muted">
              Quantity
              <input
                className="min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
                min="0.0001"
                name="quantity"
                required
                step="any"
                type="number"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs leading-4 text-muted">
              Price
              <input
                className="min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
                min="0.01"
                name="price"
                required
                step="any"
                type="number"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs leading-4 text-muted">
              Fees
              <input
                className="min-h-11 w-full rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
                min="0"
                name="fees"
                required
                step="any"
                type="number"
                defaultValue="0"
              />
            </label>
          </div>

          {validationError && (
            <p className="m-0 text-sm text-loss" role="alert">
              {validationError}
            </p>
          )}
          {mutation.isError && (
            <ErrorState
              message="The transaction could not be saved."
              onRetry={() => {
                if (mutation.variables) {
                  mutation.mutate(mutation.variables, { onSuccess: onClose })
                }
              }}
            />
          )}

          <div className="mt-1 flex justify-end gap-2">
            <Button onClick={onClose} variant="secondary">Cancel</Button>
            <Button disabled={mutation.isPending} type="submit">
              {mutation.isPending ? 'Saving…' : 'Save transaction'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
