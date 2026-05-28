// Riptune Companion - Page info loader
// Reads the active tab, extracts metadata via the content script, and updates the UI.

import { state } from './state.js';
import { detectPlatform, getPlatformIcon } from './platform.js';
import { setUnsupported, showSupported } from './ui.js';

// ---- Cached DOM refs ----
const urlBadge     = document.getElementById('url-badge');
const urlTitle     = document.getElementById('url-title');
const urlDomain    = document.getElementById('url-domain');
const urlThumbnail = document.getElementById('url-thumbnail');
const thumbWrap    = document.getElementById('thumbnail-wrap');

/**
 * Detects the current active tab, enriches metadata via the content script where
 * available, then populates the URL card and shows the action panel.
 */
export async function loadPageInfo() {
  urlTitle.textContent = chrome.i18n.getMessage('loading');
  urlDomain.textContent = '—';

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url) { setUnsupported(); return; }

    state.currentUrl = tab.url;
    const platform = detectPlatform(state.currentUrl);
    if (!platform) { setUnsupported(); return; }

    state.isSupported = true;

    const u = state.currentUrl;
    let initialIsPlaylist = false;
    let initialIsPlaylistOnly = false;
    try {
      const parsedUrl = new URL(u);
      if (parsedUrl.searchParams.has('list')) {
        initialIsPlaylist = true;
        if (!parsedUrl.searchParams.has('v') && !parsedUrl.pathname.includes('/watch')) {
          initialIsPlaylistOnly = true;
        }
      } else if (parsedUrl.pathname.includes('/sets/')) {
        initialIsPlaylist = true;
        initialIsPlaylistOnly = true;
      } else if (parsedUrl.searchParams.has('in')) {
        const inParam = parsedUrl.searchParams.get('in');
        if (inParam.includes('/sets/')) {
          initialIsPlaylist = true;
          initialIsPlaylistOnly = false;
        }
      }
    } catch {
      // Basic string fallback if URL parsing throws
      if (u.includes('list=')) {
        initialIsPlaylist = true;
        if (!u.includes('v=') && !u.includes('watch')) {
          initialIsPlaylistOnly = true;
        }
      } else if (u.includes('/sets/')) {
        initialIsPlaylist = true;
        initialIsPlaylistOnly = true;
      }
    }

    const info = {
      url: state.currentUrl,
      title: tab.title
        ?.replace(' - YouTube', '')
        .replace(' - YouTube Music', '')
        .replace(' | SoundCloud', '')
        .trim() || state.currentUrl,
      thumbnail: null,
      channel: null,
      duration: null,
      isPlaylist: initialIsPlaylist,
      isPlaylistOnly: initialIsPlaylistOnly,
    };

    try {
      const pageInfo = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO' });
      if (pageInfo) {
        if (pageInfo.title)      info.title = pageInfo.title;
        if (pageInfo.thumbnail)  info.thumbnail = pageInfo.thumbnail;
        if (pageInfo.channel)    info.channel = pageInfo.channel;
        if (pageInfo.duration)   info.duration = pageInfo.duration;
      }
    } catch {
      // Content script not injected yet — fall back to tab title, that's fine.
    }

    // Update platform badge
    urlBadge.className = `url-badge is-${platform.platform}`;
    urlBadge.innerHTML = getPlatformIcon(platform.platform);

    // Update title & domain line
    urlTitle.textContent = info.title;
    try {
      const u = new URL(state.currentUrl);
      urlDomain.textContent = `${platform.label} · ${u.hostname.replace('www.', '')}`;
    } catch {
      urlDomain.textContent = platform.label;
    }

    // Thumbnail (blurred background on URL card)
    if (info.thumbnail) {
      urlThumbnail.src = info.thumbnail;
      urlThumbnail.onload  = () => thumbWrap.classList.add('visible');
      urlThumbnail.onerror = () => thumbWrap.classList.remove('visible');
    }

    showSupported(info.isPlaylist, info.isPlaylistOnly);
    state.currentInfo = info;

  } catch (err) {
    console.error('[Riptune Companion] Error loading page info:', err);
    setUnsupported();
  }
}
