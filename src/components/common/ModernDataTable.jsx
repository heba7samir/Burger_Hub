import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FiMoreHorizontal,
  FiCopy,
  FiUser,
  FiEdit2,
  FiEye,
  FiTrash2,
} from 'react-icons/fi'

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

function getRole(user) {
  if (typeof user.role === 'string') return user.role

  if (user.role?.name) return user.role.name

  if (Array.isArray(user.roles)) {
    return (
      user.roles
        .map((role) => typeof role === 'string' ? role : role?.name)
        .filter(Boolean)
        .join(', ') || '—'
    )
  }

  return '—'
}

function getStatus(user) {
  const value = user.status ?? user.is_active ?? user.active

  if (
    value === true ||
    value === 1 ||
    value === '1' ||
    String(value).toLowerCase() === 'active'
  ) {
    return 'Active'
  }

  if (
    value === false ||
    value === 0 ||
    value === '0' ||
    String(value).toLowerCase() === 'inactive'
  ) {
    return 'Inactive'
  }

  return 'Unknown'
}

function formatDate(date, language) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  const locale = language.startsWith('ar')
    ? 'ar-EG-u-nu-latn'
    : 'en-GB'

  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate)
}

const avatarColors = [
  'bg-orange-100 text-orange-700',
  'bg-blue-100 text-blue-700',
  'bg-purple-100 text-purple-700',
  'bg-emerald-100 text-emerald-700',
  'bg-amber-100 text-amber-700',
]

function SelectionCheckbox({
  checked,
  indeterminate,
  onChange,
  label,
}) {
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
      className="size-4 cursor-pointer rounded-full accent-brand"
      aria-label={label}
    />
  )
}

export default function ModernDataTable({
  data = [],
  rowKey = 'id',
  selectedIds = [],
  onSelectionChange,
  onView,
  onEdit,
  onDelete,
  type = 'admin',
  className = '',
}) {
  const { t, i18n } = useTranslation()

  const [openMenuId, setOpenMenuId] = useState(null)

  const isCustomer = type === 'customer'

  const visibleIds = data.map((item) => item[rowKey])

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
        ? [...new Set([...selectedIds, id])]
        : selectedIds.filter((selectedId) => selectedId !== id),
    )
  }

  const handleCopyEmail = async (email) => {
    if (!email) return

    try {
      await navigator.clipboard.writeText(email)
      setOpenMenuId(null)
    } catch {
      // Clipboard permission may be unavailable.
    }
  }

  const closeMenu = () => setOpenMenuId(null)

  const tableLabels = isCustomer
    ? {
        selectAll: t('customers.table.selectAll', {
          defaultValue: t('admins.table.selectAll'),
        }),
        selectRow: (name) =>
          t('customers.table.selectRow', {
            name,
            defaultValue: `Select ${name}`,
          }),
        name: t('customers.table.customer'),
        role: t('customers.table.role'),
        date: t('customers.table.joinedDate'),
        actions: t('customers.table.actions'),
        emptyTitle: t('customers.empty'),
        emptyDescription: t('customers.description'),
      }
    : {
        selectAll: t('admins.table.selectAll'),
        selectRow: (name) =>
          t('admins.table.selectRow', { name }),
        name: t('admins.table.admin'),
        role: t('admins.table.role'),
        status: t('admins.table.status'),
        actions: t('admins.table.action'),
        emptyTitle: t('admins.table.emptyTitle'),
        emptyDescription: t('admins.table.emptyDescription'),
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

          {/* Header */}
          <thead>
            <tr className="border-b border-border bg-surface">

              {onSelectionChange && (
                <th className="w-14 px-5 py-4 text-start">
                  <SelectionCheckbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    onChange={handleSelectAll}
                    label={tableLabels.selectAll}
                  />
                </th>
              )}

              <th className="px-5 py-4 text-start text-[11px] font-bold uppercase tracking-wider text-muted">
                {tableLabels.name}
              </th>

              <th className="px-5 py-4 text-start text-[11px] font-bold uppercase tracking-wider text-muted">
                {tableLabels.role}
              </th>

              {isCustomer ? (
                <th className="px-5 py-4 text-start text-[11px] font-bold uppercase tracking-wider text-muted">
                  {tableLabels.date}
                </th>
              ) : (
                <th className="px-5 py-4 text-start text-[11px] font-bold uppercase tracking-wider text-muted">
                  {tableLabels.status}
                </th>
              )}

              <th className="w-20 px-5 py-4 text-center text-[11px] font-bold uppercase tracking-wider text-muted">
                {tableLabels.actions}
              </th>
            </tr>
          </thead>

          {/* Body */}
          <tbody>
            {data.length > 0 ? (
              data.map((item, index) => {
                const id = item[rowKey]
                const isSelected = selectedIds.includes(id)
                const isMenuOpen = openMenuId === id

                const status = getStatus(item)
                const isActive = status === 'Active'
                const isInactive = status === 'Inactive'

                const role = getRole(item)

                return (
                  <tr
                    key={id ?? index}
                    className={`
                      border-b border-border last:border-0
                      transition-colors duration-200
                      hover:bg-surface/60
                      ${isSelected ? 'bg-brand/5' : ''}
                    `}
                  >
                    {onSelectionChange && (
                      <td className="px-5 py-4">
                        <SelectionCheckbox
                          checked={isSelected}
                          onChange={(checked) =>
                            handleSelectRow(id, checked)
                          }
                          label={tableLabels.selectRow(
                            item.name || '',
                          )}
                        />
                      </td>
                    )}

                    {/* Name and Email */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`
                            flex size-10 shrink-0 items-center
                            justify-center rounded-full
                            text-xs font-bold
                            ${avatarColors[index % avatarColors.length]}
                          `}
                        >
                          {getInitials(item.name) || (
                            isCustomer ? 'C' : 'A'
                          )}
                        </div>

                        <div className="min-w-0 space-y-1">
                          <p className="font-semibold text-foreground">
                            {item.name || '—'}
                          </p>

                          <p className="text-xs text-muted">
                            {item.email || '—'}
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
                        {isCustomer && role === '—'
                          ? t('customers.table.customerRole', {
                              defaultValue: 'Customer',
                            })
                          : role}
                      </span>
                    </td>

                    {/* Status or Joined Date */}
                    {isCustomer ? (
                      <td className="px-5 py-4">
                        <span className="whitespace-nowrap text-sm text-muted">
                          {formatDate(
                            item.created_at,
                            i18n.language,
                          )}
                        </span>
                      </td>
                    ) : (
                      <td className="px-5 py-4">
                        <span
                          className={`
                            inline-flex items-center gap-2
                            rounded-full px-3 py-1.5
                            text-xs font-semibold
                            ${
                              isActive
                                ? 'bg-success/10 text-success'
                                : isInactive
                                  ? 'bg-muted/10 text-muted'
                                  : 'bg-warning/10 text-warning'
                            }
                          `}
                        >
                          <span
                            className={`
                              size-1.5 rounded-full
                              ${
                                isActive
                                  ? 'bg-success'
                                  : isInactive
                                    ? 'bg-muted'
                                    : 'bg-warning'
                              }
                            `}
                          />

                          {t(
                            `admins.status.${status.toLowerCase()}`,
                          )}
                        </span>
                      </td>
                    )}

                    {/* Actions */}
                    <td className="relative px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenMenuId(
                            isMenuOpen ? null : id,
                          )
                        }
                        className="
                          inline-flex size-9 items-center
                          justify-center rounded-lg
                          text-muted transition-colors
                          hover:bg-surface hover:text-foreground
                        "
                        aria-label={t(
                          isCustomer
                            ? 'customers.actions.menu'
                            : 'admins.table.actionsFor',
                          {
                            name: item.name || '',
                            defaultValue: isCustomer
                              ? 'Customer actions'
                              : 'Admin actions',
                          },
                        )}
                        aria-expanded={isMenuOpen}
                      >
                        <FiMoreHorizontal className="size-5" />
                      </button>

                      {isMenuOpen && (
                        <div className="
                          absolute end-5 top-14 z-20
                          w-48 rounded-xl border border-border
                          bg-card p-1.5 text-start shadow-lg
                        ">

                          {/* Admin actions */}
                          {!isCustomer && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyEmail(item.email)
                                }
                                disabled={!item.email}
                                className="
                                  flex w-full items-center gap-2
                                  rounded-lg px-3 py-2.5
                                  text-xs text-foreground
                                  transition-colors hover:bg-surface
                                  disabled:opacity-50
                                "
                              >
                                <FiCopy className="size-4 text-muted" />
                                {t('admins.table.copyEmail')}
                              </button>

                              {onEdit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onEdit(item)
                                    closeMenu()
                                  }}
                                  className="
                                    flex w-full items-center gap-2
                                    rounded-lg px-3 py-2.5
                                    text-xs text-foreground
                                    transition-colors hover:bg-surface
                                  "
                                >
                                  <FiEdit2 className="size-4 text-muted" />
                                  {t('admins.table.editAdmin')}
                                </button>
                              )}
                            </>
                          )}

                          {/* Customer actions */}
                          {isCustomer && (
                            <>
                              {onView && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onView(item)
                                    closeMenu()
                                  }}
                                  className="
                                    flex w-full items-center gap-2
                                    rounded-lg px-3 py-2.5
                                    text-xs text-foreground
                                    transition-colors hover:bg-surface
                                  "
                                >
                                  <FiEye className="size-4 text-muted" />
                                  {t('customers.actions.viewDetails')}
                                </button>
                              )}

                              {onEdit && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onEdit(item)
                                    closeMenu()
                                  }}
                                  className="
                                    flex w-full items-center gap-2
                                    rounded-lg px-3 py-2.5
                                    text-xs text-foreground
                                    transition-colors hover:bg-surface
                                  "
                                >
                                  <FiEdit2 className="size-4 text-muted" />
                                  {t('customers.actions.edit')}
                                </button>
                              )}

                              {onDelete && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDelete(item)
                                    closeMenu()
                                  }}
                                  className="
                                    flex w-full items-center gap-2
                                    rounded-lg px-3 py-2.5
                                    text-xs text-danger
                                    transition-colors hover:bg-danger/10
                                  "
                                >
                                  <FiTrash2 className="size-4" />
                                  {t('customers.actions.delete')}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={
                    (onSelectionChange ? 1 : 0) + 4
                  }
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
                      {tableLabels.emptyTitle}
                    </p>

                    <p className="text-xs text-muted">
                      {tableLabels.emptyDescription}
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