import { Spinner, cn } from '@heroui/react'
import { useTranslation } from 'react-i18next'

// Centered spinner with a label. Use for page-level loading and route fallbacks.
// For content-shaped placeholders use HeroUI's <Skeleton /> inside dashboard components.
export default function LoadingState({ label, className }) {
  const { t } = useTranslation()
  const text = label ?? t('states.loading')

  return (
    <div className={cn('flex min-h-48 flex-col items-center justify-center gap-3 text-muted', className)}>
      {/* The Spinner's default aria-label is English-only, so pass the translated text */}
      <Spinner size="lg" aria-label={text} />
      <p className="text-sm">{text}</p>
    </div>
  )
}
