import Button from './Button'

type ErrorStateProps = {
  message: string
  onRetry: () => void
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-start gap-3" role="alert">
      <p className="m-0 text-sm text-ink">{message}</p>
      <Button onClick={onRetry}>Retry</Button>
    </div>
  )
}
