type WeightBarProps = { weightPct: number }

export default function WeightBar({ weightPct }: WeightBarProps) {
  const fillWidth = Math.min(100, Math.max(0, (weightPct / 10) * 100))

  return (
    <span
      aria-label={`${weightPct.toFixed(1)} percent weight`}
      className="inline-flex h-1.5 w-16 overflow-hidden rounded-full bg-divider"
    >
      <span className="h-full rounded-full bg-brand" style={{ width: `${fillWidth}%` }} />
    </span>
  )
}
