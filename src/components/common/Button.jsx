import { Button as HeroButton, Spinner } from '@heroui/react'

// HeroUI Button plus two conveniences used everywhere:
//  - isLoading: shows a spinner (hidden from screen readers: HeroUI's own label is English-only) and blocks presses
//  - icon: leading icon (or the only content with `isIconOnly`, which needs an aria-label)
// Everything else (variant, size, onPress, type, slot, ...) passes straight through.
export default function Button({ isLoading = false, icon, children, ...props }) {
  return (
    <HeroButton isPending={isLoading} {...props}>
      {({ isPending }) => (
        <>
          {isPending ? <Spinner color="current" size="sm" role="presentation" aria-hidden="true" /> : icon}
          {children}
        </>
      )}
    </HeroButton>
  )
}
