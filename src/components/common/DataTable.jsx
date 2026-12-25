
import EmptyState from './EmptyState'

export default function DataTable({
  columns = [],
  rows = [],
  keyField = 'id',
  emptyTitle,
  emptyDescription,
  className = '',
}) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle || 'No results'}
        description={emptyDescription}
      />
    )
  }

  return (
    <div
      className={`
        overflow-x-auto
        rounded-[2px]
        border border-border
        bg-card
        ${className}
      `}
    >
      <table className="w-full min-w-[720px] text-start text-sm">
        <thead>
          <tr className="border-b border-border text-xs font-bold uppercase tracking-wide text-muted">
            {columns.map((column) => (
              <th
                key={column.key}
                className="whitespace-nowrap px-4 py-4 text-start"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-border">
          {rows.map((row, index) => (
            <tr
              key={row[keyField] ?? index}
              className="transition-colors hover:bg-surface/50"
            >
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="whitespace-nowrap px-4 py-4 text-foreground"
                >
                  {column.render
                    ? column.render(row)
                    : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
