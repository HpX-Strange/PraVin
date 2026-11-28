import type { ReactNode } from 'react'
import Card from './Card'

type StatTileProps = {
  label: string
  value: ReactNode
  note: string
}

export default function StatTile({ label, value, note }: StatTileProps) {
  return (
    <Card className="min-w-0" padding={12}>
      <p className="m-0 text-xs leading-4 text-muted">{label}</p>
      <p className="mt-0.5 mb-0 text-xl leading-6 font-semibold text-ink">{value}</p>
      <p className="mt-0.5 mb-0 text-xs leading-4 text-muted">{note}</p>
    </Card>
  )
}
