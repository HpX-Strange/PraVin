import { useState, type KeyboardEvent, type MouseEvent } from 'react'
import type { SeriesPoint } from '../../api/types'
import { formatDate, formatINR } from '../../lib/format'

type LineChartProps = {
  data: SeriesPoint[]
  totalValue: number
  ariaLabel: string
}

const width = 560
const height = 180
const minValue = 99
const maxValue = 120

function getPoint(index: number, values: number[]): [number, number] {
  const x = (index / Math.max(1, values.length - 1)) * width
  const y = height - 20 - ((values[index] - minValue) / (maxValue - minValue)) * 126
  return [x, y]
}

function makePath(values: number[]): string {
  return values
    .map((_, index) => {
      const [x, y] = getPoint(index, values)
      return `${index === 0 ? 'M' : 'L'}${x} ${y}`
    })
    .join(' ')
}

export default function LineChart({ data, totalValue, ariaLabel }: LineChartProps) {
  const [activeIndex, setActiveIndex] = useState(Math.max(0, data.length - 1))
  const portfolio = data.map((point) => point.portfolio)
  const benchmark = data.map((point) => point.benchmark)
  const selectedPoint = data[activeIndex]
  const [activeX, activeY] = getPoint(activeIndex, portfolio)
  const pointValue = selectedPoint
    ? Math.round((totalValue * selectedPoint.portfolio) / (data.at(-1)?.portfolio ?? 1))
    : totalValue
  const tooltipLeft = Math.min(98, Math.max(24, (activeX / width) * 100))
  const tooltipTop = Math.max(12, (activeY / height) * 100 - 3)

  function handleMouseMove(event: MouseEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const position = (event.clientX - bounds.left) / bounds.width
    setActiveIndex(Math.round(position * (data.length - 1)))
  }

  function handleKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const direction = event.key === 'ArrowLeft' ? -1 : 1
      setActiveIndex((index) => Math.min(data.length - 1, Math.max(0, index + direction)))
    }
  }

  return (
    <div className="relative h-[180px] w-full">
      <svg
        aria-label={ariaLabel}
        className="h-full w-full overflow-visible"
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setActiveIndex(data.length - 1)}
        onMouseMove={handleMouseMove}
        role="img"
        tabIndex={0}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
      >
        {[30, 70, 110, 150].map((y) => (
          <line
            key={y}
            stroke="var(--border)"
            strokeWidth="1"
            x1="0"
            x2={width}
            y1={y}
            y2={y}
          />
        ))}
        <path
          d={makePath(benchmark)}
          fill="none"
          stroke="var(--benchmark)"
          strokeDasharray="5 4"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={makePath(portfolio)}
          fill="none"
          stroke="var(--brand)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
        />
        <line
          stroke="var(--slate-400)"
          strokeDasharray="3 3"
          strokeWidth="1"
          x1={activeX}
          x2={activeX}
          y1={activeY}
          y2={height - 5}
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={activeX}
          cy={activeY}
          fill="var(--brand)"
          r="4"
          stroke="white"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {selectedPoint && (
        <div
          aria-live="polite"
          className="pointer-events-none absolute z-10 rounded-lg bg-tooltip-bg px-3 py-1.5 text-[11px] leading-4 text-white"
          role="status"
          style={{ left: `${tooltipLeft}%`, top: `${tooltipTop}%`, transform: 'translate(-100%, -100%)' }}
        >
          <span className="block text-slate-300">{formatDate(selectedPoint.date)}</span>
          <span className="block font-semibold">{formatINR(pointValue)}</span>
        </div>
      )}
    </div>
  )
}
