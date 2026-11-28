type RangeBarProps = {
  position: number
}

export default function RangeBar({ position }: RangeBarProps) {
  const clampedPosition = Math.min(100, Math.max(0, position))

  return (
    <span
      aria-label={`52-week range position: ${clampedPosition}%`}
      className="relative inline-flex h-6 w-[120px] shrink-0 items-center"
      role="img"
    >
      <span aria-hidden="true" className="h-1.5 w-full rounded-full bg-divider" />
      <span
        aria-hidden="true"
        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand"
        style={{ left: `${clampedPosition}%` }}
      />
    </span>
  )
}
