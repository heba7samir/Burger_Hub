import { Alert as HeroAlert } from '@heroui/react'

// Inline message box. status: 'danger' | 'warning' | 'success' | 'accent' | 'default'.
//   <Alert status="danger">Something went wrong</Alert>
export default function Alert({ status = 'danger', title, children, className }) {
  return (
    <HeroAlert status={status} className={className}>
      <HeroAlert.Indicator />
      <HeroAlert.Content>
        {title && <HeroAlert.Title>{title}</HeroAlert.Title>}
        {children && <HeroAlert.Description>{children}</HeroAlert.Description>}
      </HeroAlert.Content>
    </HeroAlert>
  )
}
