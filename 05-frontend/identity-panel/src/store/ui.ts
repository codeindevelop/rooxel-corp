import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/**
 * Purely presentential client state.
 *
 * Anything that is *server* truth (identity, sessions, preferences that must
 * survive other devices) lives in TanStack Query, not here. This store only
 * holds layout decisions that are local to this browser.
 *
 * Note: the active language is NOT here — `src/i18n` owns it, because
 * direction (`rtl`/`ltr`) is derived from locale metadata and must stay in
 * lock-step with `document.documentElement.lang/dir`.
 */
export type ThemeMode = 'light' | 'dark' | 'system';

interface UIState {
  /** Mobile: whether the primary sidebar overlay is open. */
  sidebarOpen: boolean;
  /** Desktop: whether the primary sidebar is collapsed to icons only. */
  sidebarCollapsed: boolean;
  theme: ThemeMode;
  /** Whether the OS asks for reduced motion (mirrors `prefers-reduced-motion`). */
  reducedMotion: boolean;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setReducedMotion: (reduced: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      sidebarCollapsed: false,
      theme: 'system',
      reducedMotion: false,

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      toggleSidebarCollapsed: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setTheme: (theme) => set({ theme }),
      setReducedMotion: (reduced) => set({ reducedMotion: reduced }),
    }),
    {
      name: 'rooxel-ui',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
        reducedMotion: state.reducedMotion,
      }),
    }
  )
);

/** Convenience selector: is the sidebar expanded (desktop) or open (mobile)? */
export const isExpanded = (state: UIState) => !state.sidebarCollapsed;
