
// import { Toaster as SonnerToaster } from 'sonner'
// import { useTranslation } from 'react-i18next'
// import { useUIStore } from '@/store/useUIStore'
// import { LANGUAGES } from '@/utils/constants'

// export default function Toaster() {
//   const { t } = useTranslation()

//   const theme = useUIStore((state) => state.theme)
//   const language = useUIStore((state) => state.language)
//   const dir = LANGUAGES[language].dir

//   return (
//     <SonnerToaster
//       theme={theme}
//       dir={dir}
//       position={dir === 'rtl' ? 'top-left' : 'top-right'}
//       richColors
//       closeButton
//       containerAriaLabel={t('notifications.label')}
//       toastOptions={{
//         closeButtonAriaLabel: t('actions.close'),
//         style: {
//           fontFamily: 'var(--font-sans)',
//         },
//       }}
//       style={{
//         '--normal-bg': 'var(--overlay)',
//         '--normal-text': '#FFFFFF',
//         '--normal-border': 'transparent',

//         '--success-bg': '#4D9565',
//         '--success-text': '#FFFFFF',
//         '--success-border': 'transparent',

//         '--error-bg': '#DC4545',
//         '--error-text': '#FFFFFF',
//         '--error-border': 'transparent',

//         '--warning-bg': '#C58A3A',
//         '--warning-text': '#FFFFFF',
//         '--warning-border': 'transparent',

//         '--info-bg': '#5686B5',
//         '--info-text': '#FFFFFF',
//         '--info-border': 'transparent',
//       }}
//     />
//   )
// }
 

import { Toaster as SonnerToaster } from 'sonner'
import { useTranslation } from 'react-i18next'
import { useUIStore } from '@/store/useUIStore'
import { LANGUAGES } from '@/utils/constants'

export default function Toaster() {
  const { t } = useTranslation()

  const theme = useUIStore((state) => state.theme)
  const language = useUIStore((state) => state.language)
  const dir = LANGUAGES[language].dir

  const isDark = theme === 'dark'

  const toastBackground = isDark
    ? 'var(--card)'
    : '#FFFFFF'

  return (
    <SonnerToaster
      theme={theme}
       duration={4000}
      dir={dir}
      position={dir === 'rtl' ? 'top-left' : 'top-right'}
      richColors
      closeButton
      containerAriaLabel={t('notifications.label')}
      toastOptions={{
        closeButtonAriaLabel: t('actions.close'),
        style: {
          fontFamily: 'var(--font-sans)',
          borderRadius: '2px',
          boxShadow: isDark
            ? '0 4px 16px rgba(0, 0, 0, 0.25)'
            : '0 4px 16px rgba(0, 0, 0, 0.08)',
        },
      }}
    style={{
  '--normal-bg': toastBackground,
  '--normal-text': 'var(--foreground)',
  '--normal-border': 'var(--border)',

  '--success-bg': toastBackground,
  '--success-text': 'var(--foreground)',
  '--success-border': 'transparent',

  '--error-bg': toastBackground,
  '--error-text': 'var(--foreground)',
  '--error-border': 'transparent',

  '--warning-bg': toastBackground,
  '--warning-text': 'var(--foreground)',
  '--warning-border': 'transparent',

  '--info-bg': toastBackground,
  '--info-text': 'var(--foreground)',
  '--info-border': 'transparent',
}}
    />
  )
}
