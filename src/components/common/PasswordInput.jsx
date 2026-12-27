
import { useState } from 'react'
import { Description, FieldError, Label, TextField } from '@heroui/react'
import { TbEye, TbEyeOff } from 'react-icons/tb'
import { useTranslation } from 'react-i18next'

export default function PasswordInput({
  label,
  description,
  error,
  placeholder,
  value,
  fullWidth = true,
  className,
  ...props
}) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      fullWidth={fullWidth}
      isInvalid={Boolean(error)}
      validationBehavior="aria"
      value={value === undefined ? undefined : (value ?? '')}
      className={`group relative flex flex-col gap-1 ${className || ''}`}
      {...props}
    >
      {label && (
        <Label
          className="
            absolute start-0 top-3 z-10
            origin-left cursor-text
            text-sm text-muted
            transition-all duration-200
            group-focus-within:top-0
            group-focus-within:text-xs
            group-focus-within:text-brand
            group-data-[filled=true]:top-0
            group-data-[filled=true]:text-xs
          "
        >
          {label}
        </Label>
      )}

      <div className="relative order-2 flex w-full items-center border-b border-border transition-colors duration-200 focus-within:border-brand">
        <input
          type={visible ? 'text' : 'password'}
          placeholder={label ? ' ' : placeholder}
          className="
            w-full min-w-0
            bg-transparent px-0 pb-2 pt-5 pe-9
            text-foreground shadow-none outline-none
            placeholder:text-muted
          "
          value={value ?? ''}
          {...props}
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          className="
            absolute end-0 top-1/2
            flex -translate-y-1/2 items-center justify-center
            text-muted transition-colors
            hover:text-foreground
          "
        >
          {visible ? (
            <TbEyeOff className="size-4" />
          ) : (
            <TbEye className="size-4" />
          )}
        </button>
      </div>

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
