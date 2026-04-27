// RipTune Chrome Extension - Content Script
// Injected on YouTube pages to extract video information.

(function () {
  'use strict';

  // Listen for messages from the popup/background requesting page info
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_PAGE_INFO') {
      const info = extractPageInfo();
      sendResponse(info);
    }
  });

  function extractPageInfo() {
    const url = window.location.href;
    let title = document.title;
    let thumbnail = null;
    let isPlaylist = false;
    let duration = null;
    let channel = null;

    // Clean up YouTube title suffix
    title = title.replace(' - YouTube', '').replace(' - YouTube Music', '').trim();

    // Try to get the video thumbnail
    const videoId = new URLSearchParams(window.location.search).get('v');
    if (videoId) {
      thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
    }

    // Check if it's a playlist
    isPlaylist = url.includes('list=') && !url.includes('watch?v=');

    // Try to get channel name
    const channelEl =
      document.querySelector('ytd-channel-name yt-formatted-string a') ||
      document.querySelector('#channel-name a') ||
      document.querySelector('.ytd-channel-name a');
    if (channelEl) {
      channel = channelEl.textContent?.trim() || null;
    }

    // Try to get duration from the player
    const durationEl = document.querySelector('.ytp-time-duration');
    if (durationEl) {
      duration = durationEl.textContent?.trim() || null;
    }

    return { url, title, thumbnail, isPlaylist, duration, channel };
  }
})();
