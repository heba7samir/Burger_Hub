
import { Modal as HeroModal } from '@heroui/react'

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
        <HeroModal.Dialog className="rounded-[2px] border border-border">
          <HeroModal.CloseTrigger />

          {/* Modal Header */}
          <HeroModal.Header>
            <HeroModal.Heading>{title}</HeroModal.Heading>
          </HeroModal.Header>

          {/* Modal Content */}
          <HeroModal.Body>
            {children}
          </HeroModal.Body>

          {/* Modal Footer */}
          {footer && (
            <HeroModal.Footer>
              {footer}
            </HeroModal.Footer>
          )}
        </HeroModal.Dialog>
      </HeroModal.Container>
    </HeroModal.Backdrop>
  )
}
