import { cn } from '@heroui/react'
import { TbInbox } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'

// "Nothing here" placeholder. Pass `action` (a Button) to invite the next step.
//   <EmptyState title={t('states.noResults')} description={t('states.noResultsHint')} />
export default function EmptyState({ icon, title, description, action, className }) {
  const { t } = useTranslation()

  return (
    <div
      className={cn('flex flex-col items-center justify-center gap-3 px-6 py-12 text-center', className)}
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-default text-muted">
        {icon ?? <TbInbox className="size-7" />}
      </div>
      <h3 className="text-base font-semibold text-foreground">{title ?? t('states.empty')}</h3>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action}
    </div>
  )
}
