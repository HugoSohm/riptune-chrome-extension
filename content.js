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
    let isPlaylistOnly = false;
    let duration = null;
    let channel = null;

    // Clean up YouTube/SoundCloud title suffix
    title = title
      .replace(' - YouTube', '')
      .replace(' - YouTube Music', '')
      .replace(' | SoundCloud', '')
      .replace('Stream ', '')
      .replace('listen to ', '')
      .trim();

    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      // YouTube specific extraction
      const videoId = new URLSearchParams(window.location.search).get('v');
      if (videoId) {
        thumbnail = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
      } else {
        // Try to get playlist thumbnail
        const playlistImg = document.querySelector('ytd-playlist-header-renderer yt-image img, #img, .yt-core-image');
        if (playlistImg && playlistImg.src && !playlistImg.src.startsWith('data:')) {
          thumbnail = playlistImg.src;
        }
      }
      isPlaylist = url.includes('list=');
      isPlaylistOnly = isPlaylist && !videoId;
      
      const channelEl =
        document.querySelector('ytd-channel-name yt-formatted-string a') ||
        document.querySelector('#channel-name a') ||
        document.querySelector('.ytd-channel-name a');
      if (channelEl) channel = channelEl.textContent?.trim() || null;

      const durationEl = document.querySelector('.ytp-time-duration');
      if (durationEl) duration = durationEl.textContent?.trim() || null;
    } else if (url.includes('soundcloud.com')) {
      // SoundCloud specific extraction
      let isSet = window.location.pathname.includes('/sets/');
      let hasInSet = false;
      try {
        const parsedUrl = new URL(url);
        hasInSet = parsedUrl.searchParams.has('in') && parsedUrl.searchParams.get('in').includes('/sets/');
      } catch {}

      isPlaylist = isSet || hasInSet;
      isPlaylistOnly = isSet;
      
      // Try to get thumbnail from og:image meta tag
      const ogImage = document.querySelector('meta[property="og:image"]');
      if (ogImage) {
        thumbnail = ogImage.getAttribute('content');
      }

      // Try to get artist name
      const artistEl = document.querySelector('.playbackSoundBadge__titleContextContainer a') || 
                      document.querySelector('.soundTitle__username');
      if (artistEl) {
        channel = artistEl.textContent?.trim() || null;
      }

      // Try to get duration
      const durationEl = document.querySelector('.playbackTimeline__duration span:nth-child(2)');
      if (durationEl) {
        duration = durationEl.textContent?.trim() || null;
      }
    }

    return { url, title, thumbnail, isPlaylist, isPlaylistOnly, duration, channel };
  }
})();
