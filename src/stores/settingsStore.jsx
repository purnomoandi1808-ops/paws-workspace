import { create } from 'zustand';

const DEFAULT_SETTINGS = {
  aiModel: 'qwen3.6:27b',
  temperature: 0.7,
  theme: 'dark',
  fontSize: 16,
};

function loadSettings() {
  try {
    const saved = localStorage.getItem('paws-settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

const useSettingsStore = create((set) => ({
  ...loadSettings(),

  setAiModel: (model) => {
    set({ aiModel: model });
    localStorage.setItem('paws-settings', JSON.stringify({ ...useSettingsStore.getState(), aiModel: model }));
  },

  setTemperature: (temperature) => {
    set({ temperature });
    localStorage.setItem('paws-settings', JSON.stringify({ ...useSettingsStore.getState(), temperature }));
  },

  setTheme: (theme) => {
    set({ theme });
    localStorage.setItem('paws-settings', JSON.stringify({ ...useSettingsStore.getState(), theme }));
  },

  setFontSize: (fontSize) => {
    set({ fontSize });
    localStorage.setItem('paws-settings', JSON.stringify({ ...useSettingsStore.getState(), fontSize }));
  },
}));

export default useSettingsStore;
