// Helpers to read Laravel-style error responses from an Axios error.

export const getStatus = (error) => error?.response?.status

// `message` from the API body, if it sent one.
export function getApiMessage(error) {
  const message = error?.response?.data?.message
  return typeof message === 'string' && message.trim() ? message : undefined
}

// Validation errors (422): { errors: { email: ['...'] } } -> { email: '...' } (first message of each field).
export function getFieldErrors(error) {
  const errors = error?.response?.data?.errors
  if (!errors || typeof errors !== 'object') return {}
  return Object.fromEntries(
    Object.entries(errors)
      .map(([field, messages]) => [field, Array.isArray(messages) ? messages[0] : messages])
      .filter(([, message]) => typeof message === 'string' && message),
  )
}
