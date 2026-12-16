import { SearchField as HeroSearchField } from '@heroui/react'
import { useTranslation } from 'react-i18next'

// Search box with a clear button. onChange receives the string.
// Debounce in the caller (the page's filter hook), not here.
export default function SearchField({
  placeholder,
  'aria-label': ariaLabel,
  fullWidth = true,
  ...props
}) {
  const { t } = useTranslation()

  return (
    <HeroSearchField
      aria-label={ariaLabel ?? t('actions.search')}
      fullWidth={fullWidth}
      {...props}
    >
      <HeroSearchField.Group>
        <HeroSearchField.SearchIcon />
        <HeroSearchField.Input placeholder={placeholder ?? t('actions.search')} />
        <HeroSearchField.ClearButton />
      </HeroSearchField.Group>
    </HeroSearchField>
  )
}
