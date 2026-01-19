# X/Twitter Video Hider

A Chrome extension that hides videos from your X/Twitter feed to reduce distractions and clutter.

## Features

- Automatically hides all videos in your X/Twitter feed
- Toggle on/off with a single click
- Persists your preference across sessions
- Works with dynamically loaded content as you scroll

## Installation

1. Clone this repository or download the ZIP
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in the top right)
4. Click **Load unpacked**
5. Select the `twitter-extension` folder

## Usage

- The extension is enabled by default
- Click the extension icon in your toolbar to toggle video hiding on/off
- Your preference is saved automatically

## Files

| File | Description |
|------|-------------|
| `manifest.json` | Extension configuration |
| `content.js` | Script that detects and hides videos |
| `styles.css` | CSS rules for hiding elements |
| `popup.html/js` | Toggle UI popup |
| `icons/` | Extension icons |

## Development

To regenerate icons:
```bash
node generate-icons.js
```

## License

MIT
