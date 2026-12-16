import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  DEFAULT_LANGUAGE,
  DEFAULT_THEME,
  LANGUAGES,
  STORAGE_KEY,
  THEMES,
} from '@/utils/constants'

// UI preferences, persisted to localStorage.
export const useUIStore = create(
  persist(
    (set) => ({
      theme: DEFAULT_THEME,
      language: DEFAULT_LANGUAGE,
      sidebarCollapsed: false,

      setTheme: (theme) => THEMES.includes(theme) && set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      setLanguage: (language) => language in LANGUAGES && set({ language }),

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: STORAGE_KEY,
      partialize: ({ theme, language, sidebarCollapsed }) => ({
        theme,
        language,
        sidebarCollapsed,
      }),
      // Ignore stale or hand-edited values in localStorage.
      merge: (saved = {}, current) => ({
        ...current,
        theme: THEMES.includes(saved.theme) ? saved.theme : current.theme,
        language: saved.language in LANGUAGES ? saved.language : current.language,
        sidebarCollapsed:
          typeof saved.sidebarCollapsed === 'boolean'
            ? saved.sidebarCollapsed
            : current.sidebarCollapsed,
      }),
    },
  ),
)
