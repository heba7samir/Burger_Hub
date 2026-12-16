import { Pagination as HeroPagination } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import { useFormatters } from '@/hooks/useFormatters'

// 1 … 4 5 6 … 20 -> page numbers with ellipses, always showing first and last.
function getPageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  const start = Math.max(2, page - 1)
  const end = Math.min(totalPages - 1, page + 1)
  const items = [1]
  if (start > 2) items.push('ellipsis-start')
  for (let current = start; current <= end; current += 1) items.push(current)
  if (end < totalPages - 1) items.push('ellipsis-end')
  items.push(totalPages)
  return items
}

// Page controls with a "Showing 1–10 of 120" summary. Pages are 1-based.
// Previous/Next icons flip automatically in RTL (handled by HeroUI's styles).
export default function Pagination({ page, pageSize, totalItems, onPageChange }) {
  const { t } = useTranslation()
  const { number } = useFormatters()

  if (totalItems === 0) return null

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, totalItems)

  return (
    <HeroPagination className="w-full">
      <HeroPagination.Summary>
        {t('pagination.summary', {
          from: number(from),
          to: number(to),
          total: number(totalItems),
        })}
      </HeroPagination.Summary>
      <HeroPagination.Content>
        <HeroPagination.Item>
          <HeroPagination.Previous
            aria-label={t('pagination.previous')}
            isDisabled={page <= 1}
            onPress={() => onPageChange(page - 1)}
          >
            <HeroPagination.PreviousIcon />
            <span className="hidden sm:inline">{t('pagination.previous')}</span>
          </HeroPagination.Previous>
        </HeroPagination.Item>

        {getPageItems(page, totalPages).map((item) => (
          <HeroPagination.Item key={item}>
            {typeof item === 'number' ? (
              <HeroPagination.Link
                aria-label={t('pagination.page', { page: number(item) })}
                isActive={item === page}
                onPress={() => onPageChange(item)}
              >
                {number(item)}
              </HeroPagination.Link>
            ) : (
              <HeroPagination.Ellipsis />
            )}
          </HeroPagination.Item>
        ))}

        <HeroPagination.Item>
          <HeroPagination.Next
            aria-label={t('pagination.next')}
            isDisabled={page >= totalPages}
            onPress={() => onPageChange(page + 1)}
          >
            <span className="hidden sm:inline">{t('pagination.next')}</span>
            <HeroPagination.NextIcon />
          </HeroPagination.Next>
        </HeroPagination.Item>
      </HeroPagination.Content>
    </HeroPagination>
  )
}
