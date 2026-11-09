import type { HTMLAttributes, ReactNode } from 'react'

type ChipProps = HTMLAttributes<HTMLSpanElement> & {
  children: ReactNode
  variant?: 'gain' | 'loss' | 'neutral' | 'buy' | 'sell'
}

const variants = {
  gain: 'bg-gain-chip-bg text-gain-chip-ink',
  loss: 'bg-loss-chip-bg text-loss-chip-ink',
  neutral: 'bg-divider text-ink-2',
  buy: 'bg-brand-tint text-brand-ink',
  sell: 'bg-[#FDF3E1] text-[#7A4B05]',
}

export default function Chip({
  children,
  className = '',
  variant = 'neutral',
  ...props
}: ChipProps) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs leading-4 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
