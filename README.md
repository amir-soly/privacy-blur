<div align="center">
  <img src="icons/icon128.png" alt="Privacy Blur logo" width="96" />
  <h1>Privacy Blur</h1>
  <p><strong>Your screen. Your privacy.</strong></p>
  <p>A lightweight browser extension for hiding sensitive content from unwanted eyes.</p>
  <p>v1.1.0 · Manifest V3 · Chrome 116+ · English / فارسی</p>
  <p><a href="#features">Features</a> · <a href="#install-locally">Installation</a> · <a href="#shortcuts">Shortcuts</a> · <a href="#permissions-and-limits">Privacy &amp; limits</a></p>
</div>

A small Chromium extension for visual privacy when working with sensitive web pages, chats, or multiple browser windows. No external service, analytics, or content uploads are implemented. Preferences use Chrome Sync and may be synchronized through your browser account.

## Why Privacy Blur?

Privacy Blur is designed for everyday visual privacy in shared workspaces, public places, and multi-window workflows. Hide selected websites or inactive tabs, reveal them when needed, and quickly cover supported pages with an emergency lock.

## Features

- Protect selected domains (including subdomains), or blur all supported pages except the focused tab.
- Reveal protected sites by hovering while focused, or by focusing the tab.
- Adjustable blur strength and re-blur delay; solid full-page cover option.
- Session-wide emergency lock, even if regular protection is disabled. Assign a shortcut in Chrome's shortcut settings.
- Chat presets for Telegram Web, WhatsApp Web and Discord, plus custom CSS regions with a visual picker. If no configured region matches, use full-page protection instead.
- Compact window and experimental read-only floating preview (Document Picture-in-Picture / tab capture).
- Persian and English UI, system light/dark theme, settings JSON export and reset.

## Install locally

1. Download and extract the release ZIP, or clone the repository.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode**, click **Load unpacked**, select the directory containing `manifest.json`.
4. Reload already-open web pages so the extension can inject its content scripts. Pin the extension icon if desired.
5. Open Privacy Blur; add your chosen domains in **Sites** or choose **All tabs** in **Protection**.

Chrome 116+ is the declared minimum. The floating preview is experimental and browser support/permissions vary. Existing Chrome Sync preferences from v1.0 are retained when updating the same unpacked extension ID.

## Shortcuts

| Shortcut | Action |
| --- | --- |
| Alt+Shift+V | Toggle regular protection |
| Alt+Shift+B | Switch protection scope |
| Alt+Shift+P | Open floating preview |
| Unassigned | Emergency lock / compact window |

Manage assignments at `chrome://extensions/shortcuts`.

## Permissions and limits

- `storage`: store preferences and temporary lock/focus state.
- `tabs`: determine the active tab and current domain, update supported open pages, and move tabs to a compact window.
- `activeTab` / `tabCapture`: user-invoked floating tab preview.
- `<all_urls>` content scripts: apply protection on web pages, including selected subdomains and all-tabs mode; relay mouse activity from supported frames.

This is visual privacy, **not encryption or a security boundary**. It does not prevent screenshots, page inspection, copying, or a malicious page from removing its overlay. Browser internal pages, the Chrome Web Store, some protected pages, browser chrome, and content not accessible to extension scripts are not covered. Pages may briefly show before scripts/settings initialize. Chat presets may become stale or match only part of a site's sensitive content. Solid cover applies to the whole page, not individual chat regions. The emergency lock covers supported loaded pages and resets when the browser session ends. The floating preview shows what the source tab renders, so source protection can also obscure that preview; it does not bypass the source's privacy protection. Do not rely on this extension for highly sensitive information.

## Custom regions

Choose **Sites → Pick a custom region**, hover over a region, use Up Arrow to select its parent, click to save or Escape to cancel. Saving enables selected-site protection, chat mode and blur for the chosen domain; it switches from all-tabs/solid-cover mode if active. For advanced rules, use `example.com :: .messages || .sidebar` and save. Rules only apply to protected domains and chat mode.

## Project structure

```text
privacy-blur/
├── manifest.json      # Extension manifest and permissions
├── background.js      # Tab, window and shortcut handling
├── content.js         # Visual privacy and region selection
├── settings.js        # Shared settings
├── popup.html         # Settings interface
├── popup.css          # Interface styles
├── popup.js           # Settings interactions
├── pip.html           # Floating preview page
├── pip.js             # Experimental tab preview
├── icons/             # Extension icons
├── README.md
└── TESTING.md
```

Built with JavaScript, HTML, CSS and Chromium extension APIs.

## Release and validation

Version 1.1.0 preserves the original core features and redesigns the UI. JavaScript syntax, manifest/assets and domain matching checks passed. Full browser integration testing remains pending because the service worker did not load in the test environment. See [TESTING.md](TESTING.md) for the manual release checklist. The source package does not choose an open-source license on behalf of the author; add a license before publishing if you want to grant reuse rights.

## Feedback

Found a bug or have an idea? Open an issue in this repository. Include your browser version, reproduction steps and expected behavior. Please do not include private page content or personal information in reports.

## License

A license has not yet been selected. Public source availability alone does not grant permission to reuse, modify or redistribute this project.
