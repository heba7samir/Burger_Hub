import {
  Description,
  FieldError,
  Input as HeroInput,
  Label,
  TextArea,
  TextField,
} from '@heroui/react'

// Labelled text field with description and error message.
// `multiline` renders a textarea. `value` / `onChange(string)` follow React Aria
// (onChange receives the string, not an event), which matches react-hook-form's Controller.
export default function Input({
  label,
  description,
  error,
  placeholder,
  multiline = false,
  rows = 4,
  value,
  fullWidth = true,
  className,
  ...props
}) {
  const Control = multiline ? TextArea : HeroInput
  const controlProps = multiline ? { rows } : {}

  return (
    <TextField
      fullWidth={fullWidth}
      isInvalid={Boolean(error)}
      validationBehavior="aria" // messages come from our Zod schemas, not the browser
      value={value === undefined ? undefined : (value ?? '')}
      className={className}
      {...props}
    >
      {label && <Label>{label}</Label>}
      <Control placeholder={placeholder} {...controlProps} />
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        description && <Description>{description}</Description>
      )}
    </TextField>
  )
}
