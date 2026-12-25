
import { SearchField as HeroSearchField } from '@heroui/react'
import { useTranslation } from 'react-i18next'

export default function SearchField({
  placeholder,
  'aria-label': ariaLabel,
  fullWidth = true,
  ...props
}) {
  const { t } = useTranslation()

  const searchText = t('actions.search')

  return (
    <HeroSearchField
      aria-label={ariaLabel || searchText}
      fullWidth={fullWidth}
      className="rounded-[2px]"
      {...props}
    >
      <HeroSearchField.Group className="rounded-[2px]">
        <HeroSearchField.SearchIcon />

        <HeroSearchField.Input
          placeholder={placeholder || searchText}
          className="rounded-[2px]"
        />

        <HeroSearchField.ClearButton />
      </HeroSearchField.Group>
    </HeroSearchField>
  )
}
