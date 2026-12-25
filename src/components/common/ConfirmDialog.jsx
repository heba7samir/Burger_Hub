import { AlertDialog } from '@heroui/react'
import { useTranslation } from 'react-i18next'
import Button from './Button'

// "Are you sure?" dialog. The parent owns the open state and closes it after
// onConfirm finishes (so an async mutation can show `isLoading` while it runs).
export default function ConfirmDialog({
  isOpen,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  status = 'danger', // 'danger' | 'warning' | 'accent' | 'success'
  isLoading = false,
  onConfirm,
}) {
  const { t } = useTranslation()

  return (
    <AlertDialog.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant="blur">
      <AlertDialog.Container>
       <AlertDialog.Dialog className="sm:max-w-[420px] rounded-[2px]">
          <AlertDialog.Header>
            <AlertDialog.Icon status={status} />
            <AlertDialog.Heading>{title}</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body>
            <p>{description}</p>
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button slot="close" variant="tertiary" isDisabled={isLoading}>
              {cancelLabel ?? t('actions.cancel')}
            </Button>
            <Button
              variant={status === 'danger' ? 'danger' : 'primary'}
              isLoading={isLoading}
              onPress={onConfirm}
            >
              {confirmLabel ?? t('actions.confirm')}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  )
}
