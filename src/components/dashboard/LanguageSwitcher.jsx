import { useTranslation } from 'react-i18next'
import { Button } from '@/components/common'
import { useUIStore } from '@/store/useUIStore'
import { LANGUAGES } from '@/utils/constants'

// Arabic <-> English toggle. The button shows the language you will switch to.
// The direction (RTL/LTR) is applied by usePreferencesSync when the store changes.
export default function LanguageSwitcher() {
  const { t } = useTranslation()
  const language = useUIStore((state) => state.language)
  const setLanguage = useUIStore((state) => state.setLanguage)
  const target = LANGUAGES[language === 'ar' ? 'en' : 'ar']

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-9 rounded-full border border-border bg-surface px-3 sm:h-10 sm:px-4"
      lang={target.code}
      aria-label={t('language.switchTo', { language: target.label })}
      onPress={() => setLanguage(target.code)}
    >
      {target.label}
    </Button>
  )
}
