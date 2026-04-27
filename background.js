// RipTune Chrome Extension - Background Service Worker (Manifest V3)
// Handles deep link communication with the RipTune desktop app.
// Uses a single-window strategy to avoid opening multiple tabs.

let pendingAction = null;

/**
 * Builds a riptune:// deep link URL.
 * @param {string} videoUrl - The YouTube (or other) URL to process.
 * @param {'download'|'analyze'|'both'} action - The action to perform.
 * @returns {string} The deep link URL.
 */
function buildDeepLink(videoUrl, action, format) {
  const encoded = encodeURIComponent(videoUrl);
  return `riptune://${action}?url=${encoded}&format=${format}`;
}

/**
 * Opens the RipTune deep link.
 * Uses chrome.tabs.update if possible to avoid creating a new tab,
 * then immediately closes the helper tab once the protocol is launched.
 */
async function openDeepLink(videoUrl, action, format) {
  const deepLink = buildDeepLink(videoUrl, action, format);
  
  // Store the pending action in case popup re-opens
  await chrome.storage.session.set({
    lastAction: { url: videoUrl, action, timestamp: Date.now() }
  });

  try {
    // 1. Try local Webhook (silent & precise) - Needs RipTune running
    const res = await fetch("http://127.0.0.1:4774/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: action, url: encodeURIComponent(videoUrl), format: format })
    });
    
    if (res.ok) {
      console.log('[RipTune] Webhook triggered successfully');
      return; // Stop here, no window opened!
    }
  } catch (webhookErr) {
    console.log('[RipTune] Webhook failed, app closed or wrong port. Falling back to deeplink...', webhookErr);
  }

  // 2. Fallback to Deeplink (Will launch RipTune but might focus / blink a tab)
  try {
    const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (activeTab) {
      // By updating the current tab to a custom protocol, Chrome intercepts it
      // and shows the 'Open application' prompt without navigating away.
      chrome.tabs.update(activeTab.id, { url: deepLink });
    }
  } catch (err) {
    console.error('[RipTune] Failed to open deep link:', err);
  }
}

const activePolls = {};

async function pollStatus(videoUrl) {
  if (activePolls[videoUrl]) return;
  activePolls[videoUrl] = true;
  
  let attempts = 0;
  const maxAttempts = 60; // 2 minutes max (every 2 seconds)
  
  const interval = setInterval(async () => {
    attempts++;
    try {
      const res = await fetch("http://127.0.0.1:4774/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: videoUrl }) // Send decoded URL
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status === "ok") {
          // Show notification
          chrome.notifications.create({
            type: "basic",
            iconUrl: "icons/icon128.png",
            title: chrome.i18n.getMessage('notificationTitle'),
            message: chrome.i18n.getMessage('notificationMessage', [data.bpm, data.key])
          });
          
          clearInterval(interval);
          delete activePolls[videoUrl];
          
          // Optionally send message to popup if it's open
          chrome.runtime.sendMessage({
            type: "ANALYSIS_COMPLETE",
            url: videoUrl,
            bpm: data.bpm,
            key: data.key
          }).catch(() => {});
        }
      }
    } catch (e) {}
    
    if (attempts >= maxAttempts) {
      clearInterval(interval);
      delete activePolls[videoUrl];
    }
  }, 2000);
}

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'OPEN_RIPTUNE') {
    const { url, action, format } = message;
    openDeepLink(url, action, format || 'mp3')
      .then(() => {
        if (action === 'analyze' || action === 'both') {
          pollStatus(url);
        }
        sendResponse({ success: true });
      })
      .catch((err) => sendResponse({ success: false, error: err.message }));
    return true; // Keep the message channel open for async response
  }

  if (message.type === 'OPEN_APP_ONLY') {
    fetch("http://127.0.0.1:4774/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "focus" })
    }).then(res => {
      // Handled silently by local webhook
    }).catch(() => {
      // Fallback: App closed, launch it using deep link
      chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
        if (tabs[0]) {
          chrome.tabs.update(tabs[0].id, { url: 'riptune://' });
        } else {
          chrome.tabs.create({ url: 'riptune://', active: true });
        }
      });
    });
    return true;
  }

  if (message.type === 'GET_CURRENT_TAB_URL') {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      sendResponse({ url: tab?.url || '', title: tab?.title || '' });
    });
    return true;
  }
});

// Listen for tab updates to notify the popup when on a supported page
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.active) {
    const supported = isSupportedUrl(tab.url);
    chrome.action.setBadgeText({ text: supported ? '' : '' });
  }
});

function isSupportedUrl(url) {
  if (!url) return false;
  return (
    url.includes('youtube.com/watch') ||
    url.includes('youtube.com/shorts') ||
    url.includes('music.youtube.com')
  );
}
