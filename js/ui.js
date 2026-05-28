// Riptune Companion - UI helpers (toast, loading state, supported/unsupported views)

import { state } from './state.js';

// ---- Cached DOM refs ----
const toastEl        = document.getElementById('toast');
const toastText      = document.getElementById('toast-text');
const toastIcon      = document.getElementById('toast-icon');
const urlCard        = document.getElementById('url-card');
const unsupported    = document.getElementById('unsupported-card');
const actionsEl      = document.getElementById('actions');
const formatRow      = document.getElementById('format-row');
const sectionActions = document.getElementById('section-actions');
const btnPlaylist    = document.getElementById('btn-playlist');
const btnDownload    = document.getElementById('btn-download');
const btnAnalyze     = document.getElementById('btn-analyze');
const btnBoth        = document.getElementById('btn-both');

/**
 * Shows a feedback toast message.
 * @param {string} message
 * @param {'success'|'error'} type
 */
export function showToast(message, type = 'success') {
  toastEl.classList.remove('hidden', 'error');
  if (type === 'error') toastEl.classList.add('error');
  toastIcon.textContent = type === 'success' ? '✓' : '✕';
  toastText.textContent = message;

  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3500);
}

/**
 * Puts all action buttons into a loading (disabled + animated) state, or restores them.
 * @param {boolean} loading
 */
export function setButtonsLoading(loading) {
  [btnDownload, btnAnalyze, btnBoth, btnPlaylist].forEach(btn => {
    btn.disabled = loading;
    btn.classList.toggle('loading', loading);
  });
}

/**
 * Switches the UI into the "unsupported page" state (hides URL card & actions).
 */
export function setUnsupported() {
  state.isSupported = false;
  urlCard.classList.add('hidden');
  unsupported.classList.remove('hidden');
  actionsEl.classList.add('hidden');
  formatRow.classList.add('hidden');
  if (sectionActions) sectionActions.classList.add('hidden');
  btnPlaylist.classList.add('hidden');
  toastEl.classList.add('hidden');
}

/**
 * Switches the UI into the "supported page" state (shows URL card & actions).
 * @param {boolean} isPlaylist - Whether to show the playlist download button.
 * @param {boolean} isPlaylistOnly - Whether it is a playlist-only page.
 */
export function showSupported(isPlaylist, isPlaylistOnly = false) {
  urlCard.classList.remove('hidden');
  unsupported.classList.add('hidden');
  actionsEl.classList.remove('hidden');
  formatRow.classList.remove('hidden');
  if (sectionActions) sectionActions.classList.remove('hidden');
  
  btnPlaylist.classList.toggle('hidden', !isPlaylist);

  // Hide single-track actions if it's a dedicated playlist-only page
  btnBoth.classList.toggle('hidden', isPlaylistOnly);
  const btnRow = document.querySelector('.btn-row');
  if (btnRow) {
    btnRow.classList.toggle('hidden', isPlaylistOnly);
  }
}
