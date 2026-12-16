import { useTranslation } from 'react-i18next'
import PageHeader from '@/components/dashboard/PageHeader'

export default function Orders() {
  const { t } = useTranslation()

  return <PageHeader title={t('nav.orders')} description={t('pages.orders.description')} />
}
