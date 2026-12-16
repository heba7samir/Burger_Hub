import dayjs from 'dayjs'
import 'dayjs/locale/ar'
import 'dayjs/locale/en'
import { DEFAULT_CURRENCY, LANGUAGES } from '@/utils/constants'

// Pure formatting helpers. They take the active language explicitly,
// so they work outside React too (services, tests).

const localeOf = (language) => (LANGUAGES[language] ?? LANGUAGES.en).locale

export function formatCurrency(value, language, currency = DEFAULT_CURRENCY) {
  return new Intl.NumberFormat(localeOf(language), {
    style: 'currency',
    currency,
  }).format(value)
}

export function formatNumber(value, language, options) {
  return new Intl.NumberFormat(localeOf(language), options).format(value)
}

// value is a fraction: 0.125 -> "12.5%"
export function formatPercent(value, language) {
  return new Intl.NumberFormat(localeOf(language), {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatDate(value, language, pattern = 'D MMM YYYY') {
  return dayjs(value).locale(language).format(pattern)
}

export function formatDateTime(value, language) {
  return formatDate(value, language, 'D MMM YYYY, h:mm A')
}
