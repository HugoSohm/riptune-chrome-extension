// Riptune Companion - Popup entry point
// Wires up event listeners and initialises the UI.
// Business logic lives in the js/ modules.

import { applyI18n }                    from './js/i18n.js';
import { loadPageInfo }                 from './js/page.js';
import { triggerAction }                from './js/actions.js';
import { showToast, setButtonsLoading } from './js/ui.js';
import { state }                        from './js/state.js';

// ---- Format tabs ----
const formatBtns = document.querySelectorAll('.format-btn');
formatBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    formatBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.selectedFormat = btn.dataset.fmt;
  });
});

// ---- Action buttons ----
document.getElementById('btn-both').addEventListener('click',     () => triggerAction('both'));
document.getElementById('btn-download').addEventListener('click', () => triggerAction('download'));
document.getElementById('btn-analyze').addEventListener('click',  () => triggerAction('analyze'));
document.getElementById('btn-playlist').addEventListener('click', () => triggerAction('playlist'));

document.getElementById('btn-open-app').addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_APP_ONLY' });
});

// ---- Background messages ----
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'ANALYSIS_COMPLETE') {
    setButtonsLoading(false);
    showToast(chrome.i18n.getMessage('analysisResult', [message.bpm, message.key]), 'success');
  }
});

// ---- Init ----
applyI18n();
loadPageInfo();
