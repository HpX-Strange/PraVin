import type { AllocationRow } from '../../api/types'
import { formatINR } from '../../lib/format'

type DonutChartProps = { data: AllocationRow[] }

const colors: Record<string, string> = {
  Equity: 'var(--brand)',
  Debt: 'var(--sky)',
  Gold: 'var(--amber)',
  Cash: 'var(--slate-400)',
}

const circumference = 2 * Math.PI * 40

export default function DonutChart({ data }: DonutChartProps) {
  let offset = 0
  const segments = data.map((row) => {
    const length = (row.pct / 100) * circumference
    const segment = { ...row, length, offset }
    offset += length
    return segment
  })

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        aria-label={`Portfolio allocation: ${data.map(({ assetClass, pct }) => `${assetClass} ${pct}%`).join(', ')}`}
        className="h-[120px] w-[120px] shrink-0"
        role="img"
        viewBox="0 0 100 100"
      >
        <circle cx="50" cy="50" fill="none" r="40" stroke="var(--divider)" strokeWidth="16" />
        {segments.map((segment) => (
          <circle
            cx="50"
            cy="50"
            fill="none"
            key={segment.assetClass}
            r="40"
            stroke={colors[segment.assetClass] ?? 'var(--slate-400)'}
            strokeDasharray={`${segment.length} ${circumference - segment.length}`}
            strokeDashoffset={-segment.offset}
            strokeWidth="16"
            transform="rotate(-90 50 50)"
          />
        ))}
      </svg>
      <ul className="m-0 flex w-full list-none flex-col gap-1 p-0 text-xs leading-4">
        {data.map((row) => (
          <li className="grid grid-cols-[1fr_auto_auto] items-center gap-3" key={row.assetClass}>
            <span className="inline-flex items-center gap-2 text-ink">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-sm"
                style={{ backgroundColor: colors[row.assetClass] ?? 'var(--slate-400)' }}
              />
              {row.assetClass}
            </span>
            <span className="text-right text-ink">{row.pct}%</span>
            <span className="w-[78px] text-right text-muted">{formatINR(row.amount)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
