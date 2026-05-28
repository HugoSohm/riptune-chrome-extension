// Riptune Companion - Deep link / action trigger

import { state } from './state.js';
import { showToast, setButtonsLoading } from './ui.js';

const urlTitle = document.getElementById('url-title');

/**
 * Sends the current page URL to the Riptune desktop app via the background worker.
 * @param {'download'|'analyze'|'both'} action
 */
export async function triggerAction(action) {
  if (!state.currentUrl || !state.isSupported) return;

  setButtonsLoading(true);
  showToast(chrome.i18n.getMessage('launching'));

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'OPEN_RIPTUNE',
      url: state.currentUrl,
      title: urlTitle.textContent,
      action,
      format: state.selectedFormat,
    });

    if (response?.success) {
      if (action === 'analyze' || action === 'both') {
        // Keep buttons loading — will be reset on ANALYSIS_COMPLETE
        showToast(chrome.i18n.getMessage('analyzing'), 'success');
      } else {
        showToast(chrome.i18n.getMessage('sentToApp'));
        setTimeout(() => setButtonsLoading(false), 1500);
      }
    } else {
      showToast(chrome.i18n.getMessage('errorApp'), 'error');
      setTimeout(() => setButtonsLoading(false), 1500);
    }
  } catch (err) {
    showToast(chrome.i18n.getMessage('errorApp'), 'error');
    console.error('[Riptune Companion]', err);
    setTimeout(() => setButtonsLoading(false), 1500);
  }
}
