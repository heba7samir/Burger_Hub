import { TbMoon, TbSun } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/common'
import { useUIStore } from '@/store/useUIStore'

// Light <-> Dark toggle. The icon shows the mode you will switch to.
export default function ThemeSwitcher() {
  const { t } = useTranslation()
  const theme = useUIStore((state) => state.theme)
  const toggleTheme = useUIStore((state) => state.toggleTheme)
  const isDark = theme === 'dark'

  return (
    <Button
      isIconOnly
      variant="ghost"
      className="size-9 min-w-0 rounded-full border border-border bg-surface sm:size-10"
      aria-label={isDark ? t('theme.switchToLight') : t('theme.switchToDark')}
      icon={isDark ? <TbSun className="size-5" /> : <TbMoon className="size-5" />}
      onPress={toggleTheme}
    />
  )
}
