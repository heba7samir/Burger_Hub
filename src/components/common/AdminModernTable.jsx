
import { useEffect, useRef, useState } from 'react'
import {
  FiMoreHorizontal,
  FiCopy,
  FiUser,
  FiCheck,
} from 'react-icons/fi'

function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

const avatarColors = [
  'bg-orange-100 text-orange-700',
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
]

function SelectionCheckbox({ checked, indeterminate, onChange }) {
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
      onChange={(event) => onChange(event.target.checked)}
      className="
        size-4 cursor-pointer accent-brand
        rounded-full
      "
      aria-label="Select row"
    />
  )
}

export default function AdminsModernTable({
  data = [],
  rowKey = 'id',
  selectedIds = [],
  onSelectionChange,
  onToggleStatus,
  className = '',
}) {
  const [openMenuId, setOpenMenuId] = useState(null)

  const visibleIds = data.map((admin) => admin[rowKey])
  const allSelected =
    visibleIds.length > 0 &&
    visibleIds.every((id) => selectedIds.includes(id))

  const someSelected =
    visibleIds.some((id) => selectedIds.includes(id)) &&
    !allSelected

  const handleSelectAll = (checked) => {
    if (!onSelectionChange) return

    if (checked) {
      onSelectionChange([
        ...new Set([...selectedIds, ...visibleIds]),
      ])
    } else {
      onSelectionChange(
        selectedIds.filter((id) => !visibleIds.includes(id)),
      )
    }
  }

  const handleSelectRow = (id, checked) => {
    if (!onSelectionChange) return

    onSelectionChange(
      checked
        ? [...selectedIds, id]
        : selectedIds.filter((selectedId) => selectedId !== id),
    )
  }

  const handleCopyEmail = async (email) => {
    try {
      await navigator.clipboard.writeText(email)
      setOpenMenuId(null)
    } catch {
      // Clipboard permission may be unavailable.
    }
  }

  return (
    <div
      className={`
        overflow-visible rounded-2xl
        border border-border bg-card
        ${className}
      `}
    >
      <div className="overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="
              border-b border-border
              bg-surface
            ">
              <th className="w-14 px-5 py-4 text-start">
                <SelectionCheckbox
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={handleSelectAll}
                />
              </th>

              <th className="
                px-5 py-4 text-start
                text-[11px] font-bold uppercase
                tracking-wider text-muted
              ">
                Admin
              </th>

              <th className="
                px-5 py-4 text-start
                text-[11px] font-bold uppercase
                tracking-wider text-muted
              ">
                Role
              </th>

              <th className="
                px-5 py-4 text-start
                text-[11px] font-bold uppercase
                tracking-wider text-muted
              ">
                Status
              </th>

              <th className="
                w-20 px-5 py-4 text-center
                text-[11px] font-bold uppercase
                tracking-wider text-muted
              ">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {data.length > 0 ? (
              data.map((admin, index) => {
                const isSelected = selectedIds.includes(admin[rowKey])
                const isActive = admin.status === 'Active'
                const isMenuOpen = openMenuId === admin[rowKey]

                return (
                  <tr
                    key={admin[rowKey] ?? index}
                    className={`
                      border-b border-border last:border-0
                      transition-colors duration-200
                      hover:bg-surface/60
                      ${isSelected ? 'bg-brand/5' : ''}
                    `}
                  >
                    {/* Checkbox */}
                    <td className="px-5 py-4">
                      <SelectionCheckbox
                        checked={isSelected}
                        onChange={(checked) =>
                          handleSelectRow(admin[rowKey], checked)
                        }
                      />
                    </td>

                    {/* Admin identity */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`
                          flex size-10 shrink-0 items-center
                          justify-center rounded-full
                          text-xs font-bold
                          ${avatarColors[index % avatarColors.length]}
                        `}>
                          {getInitials(admin.name)}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <p className="font-semibold text-foreground">
                            {admin.name}
                          </p>

                          <p className="text-xs text-muted">
                            {admin.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="px-5 py-4">
                      <span className="
                        inline-flex items-center
                        rounded-md border border-border
                        bg-surface px-2.5 py-1
                        text-xs font-medium text-foreground
                      ">
                        {admin.role}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span className={`
                        inline-flex items-center gap-2
                        rounded-full px-3 py-1.5
                        text-xs font-semibold
                        ${
                          isActive
                            ? 'bg-success/10 text-success'
                            : 'bg-muted/10 text-muted'
                        }
                      `}>
                        <span className={`
                          size-1.5 rounded-full
                          ${isActive ? 'bg-success' : 'bg-muted'}
                        `} />
                        {admin.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="relative px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(
                            isMenuOpen ? null : admin[rowKey],
                          )
                        }
                        className="
                          inline-flex size-9 items-center
                          justify-center rounded-lg
                          text-muted transition-colors
                          hover:bg-surface hover:text-foreground
                        "
                        aria-label={`Actions for ${admin.name}`}
                        aria-expanded={isMenuOpen}
                      >
                        <FiMoreHorizontal className="size-5" />
                      </button>

                      {isMenuOpen && (
                        <div className="
                          absolute end-5 top-14 z-20
                          w-48 rounded-xl border border-border
                          bg-card p-1.5 text-start
                          shadow-lg
                        ">
                          <button
                            type="button"
                            onClick={() => handleCopyEmail(admin.email)}
                            className="
                              flex w-full items-center gap-2
                              rounded-lg px-3 py-2.5
                              text-xs text-foreground
                              transition-colors hover:bg-surface
                            "
                          >
                            <FiCopy className="size-4 text-muted" />
                            Copy email
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onToggleStatus?.(admin[rowKey])
                              setOpenMenuId(null)
                            }}
                            className="
                              flex w-full items-center gap-2
                              rounded-lg px-3 py-2.5
                              text-xs text-foreground
                              transition-colors hover:bg-surface
                            "
                          >
                            {isActive ? (
                              <FiUser className="size-4 text-muted" />
                            ) : (
                              <FiCheck className="size-4 text-success" />
                            )}
                            {isActive ? 'Deactivate admin' : 'Activate admin'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-14 text-center"
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="
                      flex size-11 items-center justify-center
                      rounded-full bg-surface text-muted
                    ">
                      <FiUser className="size-5" />
                    </div>

                    <p className="text-sm font-semibold text-foreground">
                      No admins found
                    </p>

                    <p className="text-xs text-muted">
                      Try changing your search or filters.
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
