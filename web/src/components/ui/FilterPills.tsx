type FilterPillsProps<T extends string> = {
  label: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}

export default function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: FilterPillsProps<T>) {
  return (
    <div aria-label={label} className="flex flex-wrap items-center gap-1" role="group">
      {options.map((option) => {
        const selected = value === option
        return (
          <button
            aria-pressed={selected}
            className={`min-h-[44px] min-w-[44px] rounded-full px-3 text-sm transition-colors ${
              selected
                ? 'bg-brand-tint font-medium text-brand-ink'
                : 'bg-divider text-ink-2 hover:bg-border'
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
