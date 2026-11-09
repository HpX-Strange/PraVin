type SparklineProps = { values: number[]; positive: boolean }

export default function Sparkline({ values, positive }: SparklineProps) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const spread = max - min || 1
  const points = values
    .map((value, index) => {
      const x = (index / Math.max(1, values.length - 1)) * 44 + 2
      const y = 21 - ((value - min) / spread) * 18
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg aria-hidden="true" className="h-6 w-12 shrink-0" viewBox="0 0 48 24">
      <polyline
        fill="none"
        points={points}
        stroke={positive ? 'var(--gain)' : 'var(--loss)'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}
