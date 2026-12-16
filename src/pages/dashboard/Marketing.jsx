import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Marketing() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.marketing')} description={t('pages.marketing.description')} />
}
