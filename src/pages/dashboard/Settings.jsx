import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Settings() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.settings')} description={t('pages.settings.description')} />
}
