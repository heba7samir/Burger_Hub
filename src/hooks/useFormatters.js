import { useMemo } from 'react'
import { useUIStore } from '@/store/useUIStore'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercent,
} from '@/utils/formatters'

// Formatters bound to the active language. Re-renders when the language changes.
export function useFormatters() {
  const language = useUIStore((state) => state.language)

  return useMemo(
    () => ({
      language,
      currency: (value, currency) => formatCurrency(value, language, currency),
      number: (value, options) => formatNumber(value, language, options),
      percent: (value) => formatPercent(value, language),
      date: (value, pattern) => formatDate(value, language, pattern),
      dateTime: (value) => formatDateTime(value, language),
    }),
    [language],
  )
}
