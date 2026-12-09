# Changelog

All notable changes to **SSE DevTools Panel** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

GitHub Releases mirror these notes and attach the offline zip for each tag:
https://github.com/FatMii/sse-devtools-panel/releases

## [1.5.1] — 2026-12-09

### Added

- **JSON tree Expand all / Collapse all.** In the Events drawer and Request Parsed view, Expand all opens every object and array, and Collapse all returns to the default depth (the root plus one level). Empty `{}` / `[]` stay on one line. Very long strings still use Show more.

### Fixed

- **Long JSON fields stay inside the pane.** A long key or string no longer stretches the tree. The value stays on the same line as the key, and wrapped lines line up with the start of the value.

## [1.5.0] — 2026-11-30

### Added

- **HAR export and import.** Export the selected stream as HAR 1.2. The response body is the raw stream, and a private `_eventstream` field keeps events and timings so the same file imports back exactly. Import also accepts a Chrome or Charles HAR that still has the response body, plus `.sse` files. **More → Paste raw** rebuilds a stream from pasted SSE, NDJSON, or Connect+JSON text
- **Streams opened inside iframes are captured.** Both content scripts now run in every frame (`all_frames`,
  including `about:blank` / `srcdoc` frames through `match_about_blank` and `match_origin_as_fallback`), and
  request ids carry a per-frame token so the page and its frames no longer collide. Try it with
  **Fetch SSE in iframe** on `pnpm demo`.

## [1.4.0] — 2026-11-05

### Added

- **Keyboard shortcuts** when the panel is focused and the cursor is outside a text field: `P` pauses or resumes the UI, `/` opens Search All, `E` exports the selected stream as JSON, `1`–`5` switch Events, Request, Conversation, Timing, and Raw. With the event drawer open, `←` / `→` move between events and `Esc` closes menus. The full list is under **More → Shortcuts**, or press `?`
- **Stall threshold** on the Timing toolbar (default 400 ms, range 50–10000). Saved in `chrome.storage.sync` and applied immediately
- Sidebar note that requests started inside a page Service Worker are not captured
- Anomaly scan includes waits at or above the current stall threshold. A stream with hits shows **N anomalies** under its meta and opens that stream only; **More → Anomalies** still scans every stream
- Conversation toolbar **Profile:** re-merges the whole stream with a selected profile. **Auto** detects again. Anthropic stays detection-only

### Changed

- README (en/zh) and the website spotlight cover profile override and the per-stream anomaly link

## [1.3.0] — 2026-10-12

### Changed

- **Rename Timeline → Timing** (UI tab, i18n, DOM ids, CSS, view module); Chinese label **时序**
- **Timing redesign** — KPI strip, Canvas LOD arrival density + wait-ms dual track, zoom / pan / Fit + minimap, phase bands, longest-waits list, stall / reconnect pins, and by-event-type rows with filters
- Stall / hot gap threshold unified to **400ms**
- Docs: README (en/zh), website feature copy, onboarding tour Timing step, and refreshed screenshots (`tab-timing.png` + `tab-timing-lists.png`, `deepseek-timing.gif`, `main-workbench.png`, `panel-overview.gif`)

## [1.2.6] — 2026-09-29

### Added

- First-run **onboarding tour** (driver.js spotlight): streams, import, tabs, and More menu
- **More** menu: replay the guided tour anytime
- **Sample stream**: load a built-in SSE sample without a live page

## [1.2.5] — 2026-09-17

### Added

- Stream list **wall-clock** start time (and end time when finished) so same-URL streams are easier to tell apart
- Detail meta shows absolute start → end plus duration
- Path hover tooltip shows the full URL

### Changed

- Sidebar minimum width raised to 265px for stable layout

## [1.2.4] — 2026-09-10

### Changed

- Request body capture soft ceiling raised from 256KB to ~8MB so typical payloads stay intact
- Source / Parsed long text folds by default with Show more / Copy (Network-like)
- Expand hover warns that large payloads may lag the panel
- Relay buffer while the panel is closed raised to 16MB

## [1.2.3] — 2026-09-08

### Fixed

- Request payload context menu: hidden Copy items no longer stay visible; object/array nodes provide Copy value
- Source view: toolbar Copy plus right-click Copy Data for the raw request body

### Changed

- Soft Context Menu / parsed payload chrome aligned closer to Network
- Ignore synced `website/public/screenshots/*` so local website builds stay out of `git status`

## [1.2.2] — 2026-08-27

### Added

- JSON tree **substring** `<mark>` highlighting in Events drawer / Parsed JSON

### Fixed

- Long collapsed strings auto-expand when the hit is only in the truncated tail
- Collapsible string meta / Show more / Copy stay trailing after wrapped text
- Windows build: avoid `fs.cpSync` crash on non-ASCII project paths (#29)

## [1.2.1] — 2026-08-25

### Added

- Parsed JSON tree: long string leaves abbreviated like Chrome Network (size + Show more/less + Copy)
- Applies to Request Payload Parsed view and Events drawer JSON tree
- en/zh i18n; unit tests for truncate/size helpers

## [1.2.0] — 2026-08-22

### Added

- **Night theme** for the DevTools panel — Light / Night / Follow DevTools
- Toolbar Theme menu with preference saved in Chrome sync
- Night token palette aligned with store promo visuals
- en/zh i18n for theme labels
- Chrome Web Store promo assets under `/assets/store/`

## [1.1.3] — 2026-08-18

### Added

- Show fetch/XHR rows in Streams while still pending when Accept / `?stream=true` / `stream: true` already look like a stream; discard if the response is not (#19)
- Conversation: merge Tongyi/Qwen `bar/workflow` thinking into reasoning and weather tools

## [1.1.2] — 2026-08-14

### Fixed

- Request/conversation subtab underline polish (matches main tabs)
- Conversation tools pane scroll for long result lists

### Changed

- Docs: Chrome Web Store install links; DeepSeek and demo screenshot GIFs

## [1.1.1] — 2026-08-10

### Fixed

- Raw / Conversation: stop scrollbar drift while streaming and runaway wheel scroll
- Kimi: stop treating all kimi hosts as `connect-json`; strip citation chips from Conversation content

### Changed

- CI: required English synthetic fixtures under `fixtures/vendors/`
- Docs / hygiene cleanup

## [1.1.0] — 2026-08-10

### Added

- Virtualize Events / Conversation / Raw; throttle detail refresh; incremental AI merge sessions
- Buffer page traffic until the DevTools panel connects; wider stream detection; EventSource `on*` custom event capture
- Demo stress stream (10k events) and refreshed landing paths

### Changed

- Broader header redaction; PRIVACY and README updates
- Split panel CSS modules; migrate unit tests to Vitest

## [1.0.0] — 2026-08-07

### Added

- Initial public release: Chromium DevTools panel for SSE / EventSource / NDJSON capture, Events, Request, Conversation, Timing, Raw, import/export, and local demo

[1.5.1]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.5.1
[1.5.0]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.5.0
[1.4.0]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.4.0
[1.3.0]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.3.0
[1.2.6]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.6
[1.2.5]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.5
[1.2.4]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.4
[1.2.3]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.3
[1.2.2]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.2
[1.2.1]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.1
[1.2.0]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.2.0
[1.1.3]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.1.3
[1.1.2]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.1.2
[1.1.1]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.1.1
[1.1.0]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.1.0
[1.0.0]: https://github.com/FatMii/sse-devtools-panel/releases/tag/v1.0.0
