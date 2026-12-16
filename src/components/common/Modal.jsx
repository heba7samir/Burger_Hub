import { Modal as HeroModal } from '@heroui/react'

// Controlled dialog with title, scrollable body and optional footer.
//   const modal = useOverlayState()            // from @heroui/react
//   <Modal isOpen={modal.isOpen} onOpenChange={modal.setOpen} title="...">...</Modal>
// For destructive confirmations use <ConfirmDialog /> instead.
export default function Modal({
  isOpen,
  onOpenChange,
  title,
  children,
  footer,
  size = 'md',
  isDismissable = true,
}) {
  return (
    <HeroModal.Backdrop
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={isDismissable}
      variant="blur"
    >
      <HeroModal.Container size={size}>
        <HeroModal.Dialog>
          <HeroModal.CloseTrigger />
          <HeroModal.Header>
            <HeroModal.Heading>{title}</HeroModal.Heading>
          </HeroModal.Header>
          <HeroModal.Body>{children}</HeroModal.Body>
          {footer && <HeroModal.Footer>{footer}</HeroModal.Footer>}
        </HeroModal.Dialog>
      </HeroModal.Container>
    </HeroModal.Backdrop>
  )
}
