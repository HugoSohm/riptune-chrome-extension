<div align="center">
  <img src="icons/logo.svg" width="120" height="120" />
  <h1>RipTune Chrome Extension</h1>
  <p>Ultra-Fast Music Analyzer (BPM & Key) with Integrated YouTube Downloader.</p>

  [![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
  [![Vite](https://img.shields.io/badge/Vite-8-E34C26?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
  [![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1.17-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![Manifest V3](https://img.shields.io/badge/Manifest-V3-9966FF?style=flat-square&logo=webbrowser&logoColor=white)](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest)
  [![Support on Ko-fi](https://img.shields.io/badge/Support%20on%20Ko--fi-F16061?style=flat-square&logo=ko-fi&logoColor=white)](https://ko-fi.com/riptune)
</div>

---

**RipTune Chrome Extension** is the official extension for **[RipTune](https://github.com/HugoSohm/riptune)**, an ultra-fast music analyzer and YouTube downloader built for privacy and speed.

## ✨ Features

- 🎵 **Detect** the current YouTube URL automatically
- ⬇️ **Download** — send the track to RipTune for audio extraction
- 📊 **Analyze** — trigger BPM, key & metadata analysis in RipTune
- ⚡ **Both** — full download + analyze pipeline in one click
- 🔗 **Deep link** communication (`riptune://`) — no server needed

## 🌐 Supported Platforms

| Platform | URLs |
|---|---|
| YouTube | `youtube.com/watch`, `youtube.com/shorts`, `youtu.be/` |
| YouTube Music | `music.youtube.com` |

## 🛠️ Installation (Development)

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (top right toggle)
3. Click **Load unpacked**
4. Select this directory (`riptune-chrome-extension/`)

## 🔧 How It Works

The extension uses the `riptune://` custom URL protocol to communicate with your local RipTune desktop application:

```
riptune://download?url=<encoded-youtube-url>
riptune://analyze?url=<encoded-youtube-url>
riptune://both?url=<encoded-youtube-url>
```

RipTune must be installed and running on your machine for the deep links to work.

## 🏗️ Architecture

```
manifest.json       — Manifest V3 configuration
popup.html          — Extension popup UI
popup.css           — Premium dark theme styles
popup.js            — Popup logic (tab detection, deep link dispatch, settings)
background.js       — Service worker (message routing, deep link opener)
content.js          — Content script (YouTube DOM extraction)
icons/              — Extension icons (16, 32, 48, 128px PNG + SVG)
```

## 🔗 Deep Link Protocol Setup (RipTune App)

The `riptune://` protocol must be registered by the RipTune desktop app. This is done via Tauri's deep link plugin on first launch.

## 📜 License

GNU AGPLv3 © Hugo Sohm
