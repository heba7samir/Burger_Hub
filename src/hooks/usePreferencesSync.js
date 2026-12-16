import { useEffect } from 'react'
import i18n from '@/i18n'
import { useUIStore } from '@/store/useUIStore'
import { LANGUAGES } from '@/utils/constants'

// Keeps <html> and i18next in sync with the persisted theme and language.
// Call once, at the app root.
export function usePreferencesSync() {
  const theme = useUIStore((state) => state.theme)
  const language = useUIStore((state) => state.language)

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(theme)
    root.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.dir = LANGUAGES[language].dir
    i18n.changeLanguage(language)
  }, [language])
}
