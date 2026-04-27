// RipTune Chrome Extension - Popup Script
// Handles UI state, tab detection, and communication with background worker.

const SUPPORTED_PATTERNS = [
  { test: (u) => u.includes('youtube.com/watch') || u.includes('youtu.be/'), platform: 'youtube', label: 'YouTube' },
  { test: (u) => u.includes('youtube.com/shorts/'), platform: 'youtube', label: 'YouTube Shorts' },
  { test: (u) => u.includes('music.youtube.com'), platform: 'youtube', label: 'YouTube Music' },
];

// ---- DOM refs ----
const urlCard      = document.getElementById('url-card');
const urlBadge     = document.getElementById('url-badge');
const urlTitle     = document.getElementById('url-title');
const urlDomain    = document.getElementById('url-domain');
const urlThumbnail = document.getElementById('url-thumbnail');
const thumbWrap    = document.getElementById('thumbnail-wrap');
const unsupported  = document.getElementById('unsupported-card');
const actionsEl    = document.getElementById('actions');
const formatRow    = document.getElementById('format-row');
const formatBtns   = document.querySelectorAll('.format-btn');
const toastEl      = document.getElementById('toast');
const toastText    = document.getElementById('toast-text');
const toastIcon    = document.getElementById('toast-icon');

const btnDownload = document.getElementById('btn-download');
const btnAnalyze  = document.getElementById('btn-analyze');
const btnBoth     = document.getElementById('btn-both');
const btnOpenApp  = document.getElementById('btn-open-app');

const viewMain     = document.getElementById('view-main');

// ---- State ----
let currentUrl  = '';
let currentInfo = null;
let isSupported = false;
let selectedFormat = 'mp3';
let toastTimer  = null;

// ---- Helpers ----
function detectPlatform(url) {
  for (const p of SUPPORTED_PATTERNS) {
    if (p.test(url)) return p;
  }
  return null;
}

function applyI18n() {
  // Elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const message = chrome.i18n.getMessage(key);
    if (message) el.textContent = message;
  });

  // Elements with data-i18n-title
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    const message = chrome.i18n.getMessage(key);
    if (message) el.title = message;
  });

  // Elements with data-i18n-aria
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    const message = chrome.i18n.getMessage(key);
    if (message) el.setAttribute('aria-label', message);
  });
}

function getPlatformIcon(platform) {
  switch (platform) {
    case 'youtube':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>`;
    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>`;
  }
}

function showToast(message, type = 'success') {
  toastEl.classList.remove('hidden', 'error');
  if (type === 'error') toastEl.classList.add('error');
  toastIcon.textContent = type === 'success' ? '✓' : '✕';
  toastText.textContent = message;

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3500);
}

function setButtonsLoading(loading) {
  [btnDownload, btnAnalyze, btnBoth].forEach(btn => {
    btn.disabled = loading;
    if (loading) btn.classList.add('loading');
    else btn.classList.remove('loading');
  });
}

// ---- Deep link trigger ----
async function triggerAction(action) {
  if (!currentUrl || !isSupported) return;

  setButtonsLoading(true);
  showToast(chrome.i18n.getMessage('launching'));

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'OPEN_RIPTUNE',
      url: currentUrl,
      title: urlTitle.textContent,
      action,
      format: selectedFormat
    });

    if (response?.success) {
      if (action === 'analyze' || action === 'both') {
        showToast(chrome.i18n.getMessage('analyzing'), 'success');
        // keep buttons loading until we get ANALYSIS_COMPLETE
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
    console.error('[RipTune Popup]', err);
    setTimeout(() => setButtonsLoading(false), 1500);
  }
}

// ---- Page info loading ----
async function loadPageInfo() {
  urlTitle.textContent = chrome.i18n.getMessage('loading');
  urlDomain.textContent = '—';

  let info = { url: '', title: '', thumbnail: null, channel: null, duration: null };

  try {
    // Get current tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) {
      setUnsupported();
      return;
    }

    currentUrl = tab.url;
    const platform = detectPlatform(currentUrl);

    if (!platform) {
      setUnsupported();
      return;
    }

    isSupported = true;
    info.url = currentUrl;
    info.title = tab.title?.replace(' - YouTube', '').replace(' - YouTube Music', '').trim() || currentUrl;

    // Try to get richer info from content script
    try {
      const pageInfo = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO' });
      if (pageInfo) {
        if (pageInfo.title) info.title = pageInfo.title;
        if (pageInfo.thumbnail) info.thumbnail = pageInfo.thumbnail;
        if (pageInfo.channel) info.channel = pageInfo.channel;
        if (pageInfo.duration) info.duration = pageInfo.duration;
      }
    } catch {
      // Content script may not be injected yet (e.g. on a fresh tab load)
      // Fall back to the tab info — that's fine.
    }

    // Update badge icon
    urlBadge.className = `url-badge is-${platform.platform}`;
    urlBadge.innerHTML = getPlatformIcon(platform.platform);

    // Update title & domain
    urlTitle.textContent = info.title;

    try {
      const u = new URL(currentUrl);
      urlDomain.textContent = `${platform.label} · ${u.hostname.replace('www.', '')}`;
    } catch {
      urlDomain.textContent = platform.label;
    }

    // Thumbnail
    if (info.thumbnail) {
      urlThumbnail.src = info.thumbnail;
      urlThumbnail.onload = () => thumbWrap.classList.add('visible');
      urlThumbnail.onerror = () => thumbWrap.classList.remove('visible');
    }

    // Show actions
    urlCard.classList.remove('hidden');
    unsupported.classList.add('hidden');
    actionsEl.classList.remove('hidden');
    formatRow.classList.remove('hidden');

    // Actions are displayed


  } catch (err) {
    console.error('[RipTune Popup] Error loading page info:', err);
    setUnsupported();
  }
}

function setUnsupported() {
  isSupported = false;
  urlCard.classList.add('hidden');
  unsupported.classList.remove('hidden');
  actionsEl.classList.add('hidden');
  formatRow.classList.add('hidden');
  toastEl.classList.add('hidden');
}

// ---- Format Tabs ----
formatBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    formatBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedFormat = btn.dataset.fmt;
  });
});

// ---- Action buttons ----
btnDownload.addEventListener('click', () => triggerAction('download'));
btnAnalyze.addEventListener('click',  () => triggerAction('analyze'));
btnBoth.addEventListener('click',     () => triggerAction('both'));

btnOpenApp.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_APP_ONLY' });
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'ANALYSIS_COMPLETE') {
    setButtonsLoading(false);
    showToast(chrome.i18n.getMessage('analysisResult', [message.bpm, message.key]), 'success');
  }
});

// ---- Init ----
applyI18n();
loadPageInfo();
