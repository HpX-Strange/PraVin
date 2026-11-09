import type { CSSProperties, HTMLAttributes, ReactNode } from 'react'

type CardProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode
  padding?: number
}

export default function Card({ children, className = '', padding = 16, style, ...props }: CardProps) {
  const cardStyle: CSSProperties = { ...style, padding }

  return (
    <section
      className={`rounded-xl border border-border bg-card ${className}`}
      style={cardStyle}
      {...props}
    >
      {children}
    </section>
  )
}
