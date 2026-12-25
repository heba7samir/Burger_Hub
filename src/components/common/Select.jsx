
import {
  Description,
  FieldError,
  Label,
  ListBox,
  Select as HeroSelect,
} from '@heroui/react'

export default function Select({
  label,
  description,
  error,
  placeholder,
  options = [],
  value,
  fullWidth = true,
  ...props
}) {
  return (
    <HeroSelect
      fullWidth={fullWidth}
      placeholder={placeholder}
      isInvalid={Boolean(error)}
      validationBehavior="aria"
      value={value === '' ? null : value}
      {...props}
    >
      {/* Label */}
      {label && <Label>{label}</Label>}

      {/* Select Trigger */}
      <HeroSelect.Trigger className="rounded-[2px]">
        <HeroSelect.Value />
        <HeroSelect.Indicator />
      </HeroSelect.Trigger>

      {/* Validation Message or Description */}
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        description && <Description>{description}</Description>
      )}

      {/* Dropdown Options */}
     <HeroSelect.Popover className="rounded-[2px]">
  <ListBox className="rounded-[2px]">
          {options.map((option) => (
            <ListBox.Item
              key={option.value}
              id={option.value}
              textValue={option.label}
            >
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </HeroSelect.Popover>
    </HeroSelect>
  )
}
