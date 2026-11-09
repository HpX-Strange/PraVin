import type { ReactNode } from 'react'
import Card from './Card'
import Chip from './Chip'

type KpiCardProps = {
  label: string
  value: string
  delta: string
  variant: 'gain' | 'loss' | 'neutral'
  icon: 'wallet' | 'trending' | 'activity' | 'shield'
}

const iconPaths: Record<KpiCardProps['icon'], ReactNode> = {
  wallet: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M17 12h4M7 5V3h12" />
    </>
  ),
  trending: (
    <>
      <path d="m3 17 6-6 4 3 8-8" />
      <path d="M15 6h6v6" />
    </>
  ),
  activity: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  shield: (
    <>
      <path d="M12 3 20 6v5c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6l8-3Z" />
    </>
  ),
}

function KpiIcon({ icon }: { icon: KpiCardProps['icon'] }) {
  return (
    <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-tint text-brand">
      <svg
        aria-hidden="true"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
        viewBox="0 0 24 24"
      >
        {iconPaths[icon]}
      </svg>
    </span>
  )
}

export default function KpiCard({ label, value, delta, variant, icon }: KpiCardProps) {
  return (
    <Card className="flex min-h-[122px] min-w-0 items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-xs leading-4 text-muted">{label}</p>
        <p className="mt-0.5 mb-1 text-2xl leading-7 font-semibold text-ink">{value}</p>
        <Chip className="max-w-full whitespace-normal" variant={variant}>
          {delta}
        </Chip>
      </div>
      <KpiIcon icon={icon} />
    </Card>
  )
}
