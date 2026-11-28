import type { ReactNode } from 'react'

export type DataTableColumn<T> = {
  key: string
  header: string
  align?: 'left' | 'center' | 'right'
  render: (row: T) => ReactNode
}

type DataTableProps<T> = {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  label: string
}

export default function DataTable<T>({ columns, rows, rowKey, label }: DataTableProps<T>) {
  return (
    <div className="w-full min-w-0 max-w-full overflow-x-auto">
      <table aria-label={label} className="w-full border-collapse text-[13px] leading-5">
        <thead>
          <tr className="border-b border-divider text-[12px] leading-4 text-muted">
            {columns.map((column, index) => (
              <th
                className={`whitespace-nowrap pb-2 font-normal ${
                  column.align === 'left' || index === 0
                    ? 'text-left'
                    : column.align === 'center'
                      ? 'text-center'
                      : 'text-right'
                }`}
                key={column.key}
                scope="col"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className="border-b border-divider last:border-b-0" key={rowKey(row)}>
              {columns.map((column, index) => (
                <td
                  className={`whitespace-nowrap py-[10px] ${
                    column.align === 'left' || index === 0
                      ? 'text-left'
                      : column.align === 'center'
                        ? 'text-center'
                        : 'text-right'
                  }`}
                  key={column.key}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
