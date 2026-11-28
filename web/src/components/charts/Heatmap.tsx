import type { CSSProperties } from 'react'

type HeatmapProps = {
  labels: string[]
  matrix: number[][]
}

function cellColors(value: number): CSSProperties {
  if (value >= 0.7) {
    return { backgroundColor: '#3D4DB7', color: '#FFFFFF' }
  }
  if (value >= 0.4) {
    return { backgroundColor: '#B9C2EE', color: '#1E2A78' }
  }
  if (value >= 0.2) {
    return { backgroundColor: '#E8EEFF', color: '#1E2A78' }
  }
  return { backgroundColor: '#F1F3F6', color: '#334155' }
}

export default function Heatmap({ labels, matrix }: HeatmapProps) {
  return (
    <div className="w-full overflow-x-auto">
      <table
        aria-label="Correlation between holdings"
        className="w-full table-fixed text-center text-xs"
        style={{ borderCollapse: 'separate', borderSpacing: '4px' }}
      >
        <thead>
          <tr>
            <th aria-hidden="true" className="w-7" />
            {labels.map((label) => (
              <th className="pb-0.5 font-normal text-muted" key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map((row, rowIndex) => (
            <tr key={labels[rowIndex]}>
              <th className="pr-1 font-normal text-muted" scope="row">
                {labels[rowIndex]}
              </th>
              {row.map((value, columnIndex) => (
                <td
                  className="h-8 rounded-md font-medium"
                  key={`${labels[rowIndex]}-${labels[columnIndex]}`}
                  style={cellColors(value)}
                >
                  {value.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
