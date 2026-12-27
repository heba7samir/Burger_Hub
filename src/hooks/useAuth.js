import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import i18n from '@/i18n'
import { getStatus } from '@/services/api/errors'
import { loginAdmin, logoutAdmin } from '@/services/auth.service'
import { useAuthStore } from '@/store/useAuthStore'

// Sign in. On success the session is stored; the route guards then move the user to the dashboard.
export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession)
  return useMutation({ mutationFn: loginAdmin, onSuccess: setSession })
}

// Sign out. The local session is only cleared once the server confirmed (or already rejected the token),
// so a failed request keeps the user signed in and tells them, instead of leaving a live token behind.
export function useLogout() {
  const clearSession = useAuthStore((state) => state.clearSession)
  return useMutation({
    mutationFn: logoutAdmin,
    onSuccess: () => clearSession(),
    onError: (error) => {
      if (getStatus(error) === 401) clearSession() // the token is already invalid on the server
      else toast.error(i18n.t('auth.logoutFailed'))
    },
  })
}
