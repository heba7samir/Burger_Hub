import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Analytics() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.analytics')} description={t('pages.analytics.description')} />
}
