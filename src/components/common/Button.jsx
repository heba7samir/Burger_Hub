import { Button as HeroButton, Spinner } from '@heroui/react'

export default function Button({
  isLoading = false,
  icon,
  children,
  className,
  ...props
}) {
  return (
    <HeroButton
      isPending={isLoading}
      radius="sm"
      className={`rounded-[3px] px-8 ${className || ''}`}
      {...props}
    >
      {({ isPending }) => (
        <>
          {isPending ? (
            <Spinner
              color="current"
              size="sm"
              role="presentation"
              aria-hidden="true"
            />
          ) : (
            icon
          )}
          {children}
        </>
      )}
    </HeroButton>
  )
}