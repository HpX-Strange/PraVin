import type { EfficientFrontier } from '../../api/types'

type FrontierChartProps = {
  frontier: EfficientFrontier
}

export default function FrontierChart({ frontier }: FrontierChartProps) {
  return (
    <svg
      aria-label="Efficient frontier: the max Sharpe portfolio earns more than the current one at similar risk"
      className="block h-auto w-full"
      role="img"
      viewBox="0 0 560 260"
    >
      <path d="M60 30V220H520" fill="none" stroke="#94A3B8" strokeWidth="1" />
      <path d={frontier.curvePath} fill="none" stroke="#3D4DB7" strokeWidth="2.5" />
      <circle
        cx={frontier.maxSharpe.x}
        cy={frontier.maxSharpe.y}
        fill="#3D4DB7"
        r="7"
      />
      <text fill="#3D4DB7" fontSize="12" x={frontier.maxSharpe.x + 12} y={frontier.maxSharpe.y + 25}>
        Max Sharpe
      </text>
      <circle
        cx={frontier.current.x}
        cy={frontier.current.y}
        fill="#FFFFFF"
        r="7"
        stroke="#334155"
        strokeWidth="2"
      />
      <text fill="#334155" fontSize="12" x={frontier.current.x + 14} y={frontier.current.y + 4}>
        Current
      </text>
      <text fill="#5B6472" fontSize="12" x="60" y="19">
        Expected return
      </text>
      <text fill="#5B6472" fontSize="12" textAnchor="middle" x="290" y="246">
        Volatility (risk)
      </text>
    </svg>
  )
}
