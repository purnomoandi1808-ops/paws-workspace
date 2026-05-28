import { create } from 'zustand';

const useUiStore = create((set) => ({
  sidebarOpen: window.innerWidth > 768,
  theme: 'dark',
  fontSize: 16,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setTheme: (theme) => set({ theme }),

  setFontSize: (fontSize) => set({ fontSize }),
}));

export default useUiStore;
