import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Overview() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.overview')} description={t('pages.overview.description')} />
}




