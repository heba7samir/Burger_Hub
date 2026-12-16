import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Products() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.products')} description={t('pages.products.description')} />
}
