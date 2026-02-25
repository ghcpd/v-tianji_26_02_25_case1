import { create } from 'zustand'

/**
 * Single UI store for now. ADR-0001 leaves open: one store vs multiple slices.
 * Pro single: one place to look. Pro multiple: smaller surface per slice, clearer ownership.
 */
interface UIState {
  sidebarCollapsed: boolean
  setSidebarCollapsed: (value: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  setSidebarCollapsed: (value) => set({ sidebarCollapsed: value }),
}))
