
export default function SeparatedTable({
  columns = [],
  data = [],
  rowKey = 'id',
  className = '',
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full border-separate border-spacing-y-2 text-sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-5 py-3 text-start font-semibold text-muted whitespace-nowrap"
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
                className="group"
              >
                {columns.map((column, columnIndex) => (
                  <td
                    key={column.key}
                    className={`
                      bg-card px-5 py-4 text-muted whitespace-nowrap
                      group-hover:bg-surface transition-colors
                      ${columnIndex === 0 ? 'rounded-s-[2px]' : ''}
                      ${columnIndex === columns.length - 1 ? 'rounded-e-[2px]' : ''}
                    `}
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
