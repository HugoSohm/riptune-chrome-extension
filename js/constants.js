// Riptune Companion - Supported URL patterns

export const SUPPORTED_PATTERNS = [
  { test: (u) => u.includes('youtube.com/watch') || u.includes('youtu.be/') || u.includes('youtube.com/playlist'), platform: 'youtube', label: 'YouTube' },
  { test: (u) => u.includes('youtube.com/shorts/'), platform: 'youtube', label: 'YouTube Shorts' },
  { test: (u) => u.includes('music.youtube.com'), platform: 'youtube', label: 'YouTube Music' },
  {
    test: (u) => {
      try {
        const url = new URL(u);
        if (!url.hostname.includes('soundcloud.com')) return false;
        const pathParts = url.pathname.split('/').filter(p => p !== '');
        if (pathParts.length < 2) return false;
        const reserved = ['discover', 'stream', 'upload', 'search', 'notifications', 'messages', 'settings', 'terms-of-use', 'you', 'charts', 'popular-searches', 'pages', 'about', 'contact', 'jobs', 'press', 'blog', 'developers', 'community', 'copyright'];
        if (reserved.includes(pathParts[0])) return false;
        return true;
      } catch { return false; }
    },
    platform: 'soundcloud',
    label: 'SoundCloud'
  },
];
