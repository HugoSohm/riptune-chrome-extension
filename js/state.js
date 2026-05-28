// Riptune Companion - Shared application state
// Using a plain object so mutations are reflected across all importing modules.

export const state = {
  currentUrl: '',
  currentInfo: null,
  isSupported: false,
  selectedFormat: 'mp3',
  toastTimer: null,
};
