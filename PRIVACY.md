# Privacy Policy — Privacy Blur

Effective date: December 7, 2026  
Applies to version 1.1.0 of the Privacy Blur browser extension.

## Purpose

Privacy Blur provides visual obscuration of web pages and selected page regions to reduce casual on-screen exposure. It is not encryption, access control, or a guarantee against screenshots, screen recording, or website access to underlying content.

## Information the extension handles

- Website hostnames and user-selected domain lists are used to determine where to apply protection.
- Page structure (DOM and CSS selectors), focus, visibility, pointer activity, and browser tab/window identifiers are used locally to apply or remove the visual cover. Custom selectors chosen by the user may be saved as preferences.
- Settings including blur strength, delay, language, domain lists and custom rules are saved using Chrome's storage.sync API. If browser sync is enabled, Chrome may synchronize those settings through the user's Google account under Google's own privacy practices. Temporary active-tab and emergency-lock state is stored in browser session storage.
- The optional, user-initiated floating preview uses Chrome tab capture to display video of the selected tab locally. The implementation requests video, not audio. This feature is experimental. The extension does not intentionally record or upload the captured video.
- Exporting settings creates a JSON file on the user's device at their request. It can contain domain names and selectors; users should check the file before sharing it.

## Collection, sharing and retention

The version covered by this policy does not implement developer-operated servers, analytics, advertising, tracking, sale of user data, or transmission of page content to the developer. Settings may be synchronized by Chrome as described above; this is the only implemented synchronization mechanism. We do not use or transfer information for purposes unrelated to the extension's disclosed functionality.

Preferences persist until reset, changed or removed through the browser's extension/storage controls. An exported file remains wherever the user saves it. Browser-managed synchronized copies are subject to Chrome's storage and sync behavior. Session state is temporary. Users can disable or uninstall the extension through Chrome's extension manager.

## Permissions

The extension uses storage for settings, tabs for identifying and monitoring tabs, activeTab and tabCapture for user-invoked preview functionality, and broad page access for user-selected domain rules and automatic visual protection across supported pages. The extension cannot protect every browser-internal or restricted page.

## Limited Use

Privacy Blur's use of information received from Chrome APIs adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## Contact

For privacy questions or requests, use the project's public issue tracker: https://github.com/amir-soly/privacy-blur/issues. Please do not include sensitive information, page contents, or exported settings in public issues.

## Changes

This policy will be updated when the extension's data practices change.
