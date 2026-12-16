import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Customers() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.customers')} description={t('pages.customers.description')} />
}
