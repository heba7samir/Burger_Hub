
import { useEffect, useRef } from 'react'
import { FiCheck, FiMinus } from 'react-icons/fi'

function SelectionCheckbox({ checked, indeterminate = false, onChange }) {
  const checkboxRef = useRef(null)

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = indeterminate
    }
  }, [indeterminate])

  return (
    <input
      ref={checkboxRef}
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="
        size-4 cursor-pointer appearance-none rounded-full
        border border-muted bg-transparent
        checked:border-brand checked:bg-brand
        indeterminate:border-brand indeterminate:bg-brand
        focus-visible:outline-2 focus-visible:outline-offset-2
        focus-visible:outline-brand
      "
    />
  )
}

export default function Table({
  columns = [],
  data = [],
  rowKey = 'id',
  className = '',
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  emptyMessage = 'No data available',
  headerClassName = '',
  highlightRow = () => false,
}) {
  const visibleIds = data.map((row, index) => row[rowKey] ?? index)

  const selectedVisibleCount = visibleIds.filter((id) =>
    selectedIds.includes(id),
  ).length

  const allSelected =
    visibleIds.length > 0 && selectedVisibleCount === visibleIds.length

  const isIndeterminate =
    selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length

  const handleSelectAll = () => {
    if (!onSelectionChange) return

    if (allSelected) {
      onSelectionChange(
        selectedIds.filter((id) => !visibleIds.includes(id)),
      )
      return
    }

    onSelectionChange([...new Set([...selectedIds, ...visibleIds])])
  }

  const handleSelectRow = (id) => {
    if (!onSelectionChange) return

    const isSelected = selectedIds.includes(id)

    onSelectionChange(
      isSelected
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    )
  }

  return (
    <div
      className={`
        w-full overflow-x-auto rounded-[6px]
        border border-border bg-card
        ${className}
      `}
    >
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className={`border-b border-border ${headerClassName || 'bg-surface'}`}>
            {columns.map((column, index) => (
              <th
                key={column.key}
                className="
                  whitespace-nowrap px-5 py-4 text-start
                  text-xs font-semibold uppercase tracking-wide
                  text-foreground
                "
              >
                {selectable && index === 0 ? (
                  <div className="flex items-center gap-3">
                    <SelectionCheckbox
                      checked={allSelected}
                      indeterminate={isIndeterminate}
                      onChange={handleSelectAll}
                    />
                    <span>{column.label}</span>
                  </div>
                ) : (
                  column.label
                )}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length > 0 ? (
            data.map((row, rowIndex) => {
              const id = row[rowKey] ?? rowIndex
              const isSelected = selectedIds.includes(id)
              const isHighlighted = highlightRow(row)

              return (
                <tr
                  key={id}
                  className={`
                    border-b border-border last:border-b-0
                    transition-colors duration-200
                    ${
                      isHighlighted
                        ? 'bg-brand/10 ring-1 ring-inset ring-brand/30'
                        : 'hover:bg-brand/10'
                    }
                  `}
                >
                  {columns.map((column, columnIndex) => (
                    <td
                      key={column.key}
                      className={`
                        whitespace-nowrap px-5 py-4
                        text-sm text-muted
                        transition-colors duration-200
                        ${isHighlighted ? 'bg-brand/10' : ''}
                      `}
                    >
                      {selectable && columnIndex === 0 ? (
                        <div className="flex items-center gap-3">
                          <SelectionCheckbox
                            checked={isSelected}
                            onChange={() => handleSelectRow(id)}
                          />

                          <span>
                            {column.render
                              ? column.render(row)
                              : row[column.key]}
                          </span>
                        </div>
                      ) : column.render ? (
                        column.render(row)
                      ) : (
                        row[column.key]
                      )}
                    </td>
                  ))}
                </tr>
              )
            })
          ) : (
            <tr>
              <td
                colSpan={columns.length || 1}
                className="px-5 py-10 text-center text-muted"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
