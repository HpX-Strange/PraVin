type SegmentedTabsProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}

export default function SegmentedTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedTabsProps<T>) {
  return (
    <div aria-label={label} className="flex items-center gap-1" role="group">
      {options.map((option) => {
        const selected = value === option
        return (
          <button
            aria-pressed={selected}
            className={`min-h-11 min-w-11 rounded-lg px-2 text-xs transition-colors ${
              selected
                ? 'bg-brand-tint font-medium text-brand-ink'
                : 'text-ink-2 hover:bg-page'
            }`}
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            {option}
          </button>
        )
      })}
    </div>
  )
}
