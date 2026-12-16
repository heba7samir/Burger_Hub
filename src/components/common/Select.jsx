import { Description, FieldError, Label, ListBox, Select as HeroSelect } from '@heroui/react'

// Single-select dropdown driven by an `options` array: [{ value, label }].
// Labels must already be translated by the caller.
// `value` / `onChange(value)` work with react-hook-form's Controller ('' counts as empty).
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
      {label && <Label>{label}</Label>}
      <HeroSelect.Trigger>
        <HeroSelect.Value />
        <HeroSelect.Indicator />
      </HeroSelect.Trigger>
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        description && <Description>{description}</Description>
      )}
      <HeroSelect.Popover>
        <ListBox>
          {options.map((option) => (
            <ListBox.Item key={option.value} id={option.value} textValue={option.label}>
              {option.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </HeroSelect.Popover>
    </HeroSelect>
  )
}
