import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
  variant?: 'primary' | 'secondary'
}

export default function Button({
  children,
  className = '',
  variant = 'primary',
  ...props
}: ButtonProps) {
  const variantClass =
    variant === 'primary'
      ? 'border border-brand bg-brand text-white hover:bg-brand-ink'
      : 'border border-input-border bg-card text-ink hover:bg-page'

  return (
    <button
      className={`inline-flex min-h-[44px] items-center justify-center rounded-lg px-4 text-[14px] leading-5 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variantClass} ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  )
}
