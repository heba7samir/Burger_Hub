import { z } from 'zod'

// Messages are i18n keys: FormField translates them.
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'validation.required').email('validation.invalidEmail'),
  password: z.string().min(1, 'validation.required'),
})
