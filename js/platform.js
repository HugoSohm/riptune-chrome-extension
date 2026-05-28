// Riptune Companion - Platform detection & icon helpers

import { SUPPORTED_PATTERNS } from './constants.js';

/**
 * Returns the matching platform descriptor for a given URL, or null if unsupported.
 * @param {string} url
 * @returns {{ platform: string, label: string } | null}
 */
export function detectPlatform(url) {
  for (const p of SUPPORTED_PATTERNS) {
    if (p.test(url)) return p;
  }
  return null;
}

/**
 * Returns an inline SVG string for the given platform identifier.
 * @param {'youtube'|'soundcloud'|string} platform
 * @returns {string} SVG markup
 */
export function getPlatformIcon(platform) {
  switch (platform) {
    case 'youtube':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
      </svg>`;

    case 'soundcloud':
      return `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M11.562 16.732h.23v-7.142c-.08-.042-.162-.058-.23-.058s-.15.016-.23.058v7.142h.23zM9.548 16.732h.23V8.12a.58.58 0 0 0-.23-.042.57.57 0 0 0-.23.042v8.612h.23zM7.534 16.732h.23V9.324a.5.5 0 0 0-.23-.055.494.494 0 0 0-.23.055v7.408h.23zM5.521 16.732h.23V11.23a.58.58 0 0 0-.23-.042.57.57 0 0 0-.23.042v5.503h.23zM3.507 16.732h.23v-4.053a.5.5 0 0 0-.23-.055.494.494 0 0 0-.23.055v4.053h.23zM1.493 16.732h.23v-2.181a.58.58 0 0 0-.23-.042.57.57 0 0 0-.23.042v2.181h.23zM23.497 13.687c0-1.666-1.35-3.016-3.016-3.016-.328 0-.64.053-.93.151C19.141 8.358 16.891 6.55 14.195 6.55c-.531 0-1.041.071-1.527.202v9.98h10.3c.291 0 .529-.238.529-.529v-2.516z"/>
      </svg>`;

    default:
      return `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>`;
  }
}
