import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Categories() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.categories')} description={t('pages.categories.description')} />
}
