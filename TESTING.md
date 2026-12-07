# Release checklist — v1.1.0

Automated checks in the build environment: JavaScript syntax, manifest JSON and referenced asset existence, domain matching/normalization. A Chromium integration test was attempted, but the service worker did not load in that environment; the following manual tests remain pending. Test on a normal Chrome desktop profile before sharing publicly.

- [ ] Load unpacked without manifest or service-worker errors; reload existing web tabs.
- [ ] Add a domain by URL and by hostname; remove it; verify subdomains and unrelated domains.
- [ ] Verify hover reveal, leave delay, focus reveal, window switching and all-tabs protection with two windows.
- [ ] Adjust blur and delay; verify solid cover, including when chat mode is on.
- [ ] Activate emergency lock while regular protection is off; open a new web tab; verify unlock and toolbar badge.
- [ ] Test chat presets on Telegram, WhatsApp and Discord; verify actual sensitive regions and fallback if selectors do not match.
- [ ] Use custom region picker, parent selection and Escape. Save and delete rules. Verify invalid selector error.
- [ ] Test EN/FA layout, light/dark appearance, keyboard navigation, export, reset and browser restart.
- [ ] Verify shortcut assignments and compact window.
- [ ] Test floating preview on Chrome and Edge; check capture permissions, source blur behavior, session lock and cleanup after close. Treat this feature as experimental until verified.
- [ ] Confirm unsupported browser pages are not represented as protected.
