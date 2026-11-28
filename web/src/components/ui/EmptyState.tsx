import Button from './Button'

type EmptyStateProps = {
  message: string
  actionLabel: string
  onAction: () => void
  className?: string
}

export default function EmptyState({
  message,
  actionLabel,
  onAction,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-start gap-3 ${className}`}>
      <p className="m-0 text-sm text-muted">{message}</p>
      <Button onClick={onAction}>{actionLabel}</Button>
    </div>
  )
}
