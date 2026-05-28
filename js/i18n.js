// Riptune Companion - i18n helper

/**
 * Walks the DOM and applies chrome.i18n translations via data attributes:
 *   data-i18n        → sets textContent
 *   data-i18n-title  → sets title attribute
 *   data-i18n-aria   → sets aria-label attribute
 */
export function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const msg = chrome.i18n.getMessage(el.getAttribute('data-i18n'));
    if (msg) el.textContent = msg;
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const msg = chrome.i18n.getMessage(el.getAttribute('data-i18n-title'));
    if (msg) el.title = msg;
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const msg = chrome.i18n.getMessage(el.getAttribute('data-i18n-aria'));
    if (msg) el.setAttribute('aria-label', msg);
  });
}
