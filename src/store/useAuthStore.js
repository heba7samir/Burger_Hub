import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const AUTH_STORAGE_KEY = 'burgerhub-auth'

// The single source of truth for the admin session: whoever has a token is signed in.
// `token` and `admin` are saved to localStorage so a refresh keeps the session;
// `sessionExpired` is only in memory (it lets the login page explain why the user landed there).
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      admin: null,
      sessionExpired: false,

      setSession: ({ token, admin }) => set({ token, admin: admin ?? null, sessionExpired: false }),
      updateAdmin: (adminData) =>
  set((state) => ({
    admin: {
      ...state.admin,
      ...adminData,
    },
  })),
      clearSession: ({ expired = false } = {}) => set({ token: null, admin: null, sessionExpired: expired }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: ({ token, admin }) => ({ token, admin }),
      // Ignore anything in localStorage that is not a usable session.
      merge: (saved = {}, current) => {
        const token = typeof saved.token === 'string' && saved.token ? saved.token : null
        return { ...current, token, admin: token && saved.admin && typeof saved.admin === 'object' ? saved.admin : null }
      },
    },
  ),
)

// Keep tabs in step: signing out (or in) in one tab updates the others.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === AUTH_STORAGE_KEY) useAuthStore.persist.rehydrate()
  })
}
