
import {
  Description,
  FieldError,
  Input as HeroInput,
  Label,
  TextArea,
  TextField,
} from '@heroui/react'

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
      validationBehavior="aria"
      value={value === undefined ? undefined : (value ?? '')}
      className={`group relative flex flex-col gap-1 ${className || ''}`}
      {...props}
    >
     
<Label
  className={
    multiline
      ? 'mb-2 block text-sm font-medium text-foreground'
      : `
          order-1 absolute start-0 top-3 z-10
          origin-left cursor-text
          text-sm text-muted
          transition-all duration-200
          group-focus-within:top-0
          group-focus-within:text-xs
          group-focus-within:text-brand
          group-data-[filled=true]:top-0
          group-data-[filled=true]:text-xs
        `
  }
>
  {label}
</Label>


      
<Control
  placeholder={multiline ? placeholder : label ? ' ' : placeholder}
  {...controlProps}
  className={
    multiline
     
  ? 'order-2 w-full rounded-lg border border-border bg-background p-3 text-foreground focus:border-brand focus:ring-0'
      : `
          order-2 w-full
          rounded-none border-0 border-b border-border
          bg-transparent px-0 pb-2 pt-5
          text-foreground shadow-none outline-none
          transition-colors duration-200
          focus:border-brand focus:ring-0
        `
  }
/>


      {error ? (
        <FieldError className="order-3 text-xs">{error}</FieldError>
      ) : (
        description && (
          <Description className="order-3 text-xs text-muted">
            {description}
          </Description>
        )
      )}
    </TextField>
  )
}
