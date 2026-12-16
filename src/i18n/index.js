import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { useUIStore } from '@/store/useUIStore'
import { DEFAULT_LANGUAGE } from '@/utils/constants'
import en from './locales/en.json'
import ar from './locales/ar.json'

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  // The store hydrates synchronously from localStorage, so this is the saved language.
  lng: useUIStore.getState().language,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false }, // React already escapes output
})

export default i18n
