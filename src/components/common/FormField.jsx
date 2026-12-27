import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Input from './Input'

// Connects a form control to react-hook-form.
//   <FormField control={control} name="price" label="Price" />
//   <FormField control={control} name="category" component={Select} options={...} />
// Validation messages in Zod schemas are i18n keys (e.g. 'validation.required'),
// translated here so errors switch language with the app. Messages that are not keys (for example
// field errors sent by the API) are shown as they are.
export default function FormField({ control, name, component: Control = Input, ...props }) {
  const { t } = useTranslation()

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Control
          {...props}
          name={field.name}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={
            fieldState.error?.message
              ? t(fieldState.error.message, { defaultValue: fieldState.error.message })
              : undefined
          }
        />
      )}
    />
  )
}
