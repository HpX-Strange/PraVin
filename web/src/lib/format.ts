const percentFormatter = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
})

export function formatINR(
  amount: number,
  minimumFractionDigits: 0 | 1 | 2 = Number.isInteger(amount) ? 0 : 2,
): string {
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits,
  }).format(Math.abs(amount))
  const sign = amount < 0 ? '−' : ''

  return `${sign}₹${formattedAmount}`
}

export function formatPct(value: number, signed = false, fractionDigits = 1): string {
  const formattedValue =
    fractionDigits === 1
      ? percentFormatter.format(Math.abs(value))
      : new Intl.NumberFormat('en-US', {
          maximumFractionDigits: fractionDigits,
          minimumFractionDigits: fractionDigits,
        }).format(Math.abs(value))
  const sign = value < 0 ? '−' : signed && value > 0 ? '+' : ''

  return `${sign}${formattedValue}%`
}

export function formatDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
    year: 'numeric',
  })
    .format(date)
    .replace('Sept', 'Sep')
}
