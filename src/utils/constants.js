// Central app constants. Change defaults here.
// (index.html has a tiny pre-render script that repeats the storage key
// and the 'light' / 'en' fallbacks - keep them in sync.)

export const STORAGE_KEY = 'burgerhub-ui'

export const DEFAULT_CURRENCY = 'EGP'

export const THEMES = ['light', 'dark']
export const DEFAULT_THEME = 'light'

// `locale` drives Intl number/currency formatting; Day.js uses the language code.
// Arabic uses Western digits (0-9) everywhere so numbers, prices and dates look
// consistent. Use plain 'ar-EG' instead to get Arabic-Indic digits (٠-٩) in
// numbers and currency (note: dates would still show 0-9 with Day.js).
export const LANGUAGES = {
  en: { code: 'en', label: 'English', dir: 'ltr', locale: 'en-US' },
  ar: { code: 'ar', label: 'العربية', dir: 'rtl', locale: 'ar-EG-u-nu-latn' },
}
export const DEFAULT_LANGUAGE = 'en'
