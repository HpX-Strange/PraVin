import { useId } from 'react'

type ToggleProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  ariaLabel: string
  label?: string
  disabled?: boolean
}

export default function Toggle({
  checked,
  onChange,
  ariaLabel,
  label = 'On',
  disabled = false,
}: ToggleProps) {
  const id = useId()

  return (
    <label
      className={`inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-md text-sm text-ink ${
        disabled ? 'cursor-not-allowed opacity-60' : ''
      }`}
      htmlFor={id}
    >
      <input
        aria-label={ariaLabel}
        checked={checked}
        className="h-4 w-4 accent-brand"
        disabled={disabled}
        id={id}
        onChange={(event) => onChange(event.currentTarget.checked)}
        type="checkbox"
      />
      {label}
    </label>
  )
}
