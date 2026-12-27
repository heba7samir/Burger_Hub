import { Toaster as SonnerToaster } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useUIStore } from '@/store/useUIStore'
import { LANGUAGES } from '@/utils/constants'

// Mount once at the app root. Trigger toasts anywhere with:
//   import { toast } from 'sonner'
//   toast.success(t('...'))
// Follows the app theme and direction, and uses the design tokens for its colours.
export default function Toaster() {
  const { t } = useTranslation()
  const theme = useUIStore((state) => state.theme)
  const dir = LANGUAGES[useUIStore((state) => state.language)].dir

  return (
    <SonnerToaster
      theme={theme}
      dir={dir}
      // Bottom corners: toasts that follow Topbar actions (sign-out failed, 403) must not cover its buttons.
      position={dir === 'rtl' ? 'bottom-left' : 'bottom-right'}
      closeButton
      containerAriaLabel={t('notifications.label')}
      toastOptions={{ closeButtonAriaLabel: t('actions.close') }}
      style={{
        fontFamily: 'var(--font-sans)',
        '--normal-bg': 'var(--overlay)',
        '--normal-text': 'var(--foreground)',
        '--normal-border': 'var(--border)',
      }}
    />
  )
}
