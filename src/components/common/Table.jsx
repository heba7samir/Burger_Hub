export default function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  className = '',
}) {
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
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-border bg-surface">
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-5 py-4 text-start font-semibold text-foreground whitespace-nowrap"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            data.map((row, index) => (
              <tr
                key={row[rowKey] ?? index}
                className="border-b border-border last:border-b-0 hover:bg-surface/60 transition-colors"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="px-5 py-4 text-muted whitespace-nowrap"
                  >
                    {column.render
                      ? column.render(row)
                      : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="px-5 py-10 text-center text-muted"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}