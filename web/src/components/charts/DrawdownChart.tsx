const drawdownPath =
  'M0 20 L60 24 L120 40 L170 96 L210 160 L270 110 L330 70 L390 52 L450 30 L510 24 L560 22'
const drawdownArea = `${drawdownPath} L560 20 L0 20 Z`

export default function DrawdownChart() {
  return (
    <svg
      aria-label="Drawdown chart: deepest fall of 14.6 percent, since recovered"
      className="block h-auto w-full"
      role="img"
      viewBox="0 0 560 190"
    >
      <path d={drawdownArea} fill="#FDECEA" />
      <line stroke="#B42318" strokeWidth="2" x1="0" x2="560" y1="20" y2="20" />
      <path d={drawdownPath} fill="none" stroke="#B42318" strokeWidth="2" />
      <text fill="#B42318" fontSize="12" x="222" y="170">
        −14.6% low
      </text>
    </svg>
  )
}
