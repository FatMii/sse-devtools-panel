<p align="center">
  <img src="assets/icons/sse-devtools-logo.png" alt="SSE DevTools Panel" width="160" height="160">
</p>

<h1 align="center">SSE DevTools Panel</h1>

<p align="center">
  <em>SSE / EventSource / NDJSON debugger for Chromium DevTools (Chrome &amp; Edge)</em>
</p>

<p align="center"><a href="./README.zh-CN.md">中文</a></p>

<p align="center">
  <strong>A Chromium extension to debug SSE / EventSource / NDJSON streams in DevTools.</strong><br/>
  After install, open F12 → SSE DevTools to inspect events, conversation, timing, and global search.<br/>
  Built for long-lived streams such as AI chats, notifications, and progress updates.
</p>

<p align="center">
  <a href="https://fatmii.github.io/sse-devtools-panel/"><img alt="Website" src="https://img.shields.io/badge/Website-GitHub%20Pages-1d4ed8"></a>
  &nbsp;
  <a href="https://chromewebstore.google.com/detail/sse-devtools-panel/kffpkefnkmabnkhklmnjkihiiclggnni"><img alt="Chrome Web Store" src="https://img.shields.io/chrome-web-store/v/kffpkefnkmabnkhklmnjkihiiclggnni?label=Chrome%20Web%20Store"></a>
  &nbsp;
  <a href="https://microsoftedge.microsoft.com/addons/detail/sse-devtools-panel/jmdceeplcpkajkiaiankkabblekdehmf"><img alt="Edge Add-ons" src="https://img.shields.io/badge/Microsoft%20Edge-Get%20it-0078D7"></a>
  &nbsp;
  <a href="https://github.com/FatMii/sse-devtools-panel/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/FatMii/sse-devtools-panel/actions/workflows/ci.yml/badge.svg"></a>
  &nbsp;
  <a href="./CHANGELOG.md"><img alt="Changelog" src="https://img.shields.io/badge/Changelog-Keep%20a%20Changelog-blue"></a>
  &nbsp;
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-yellow.svg"></a>
  &nbsp;
  <a href="#"><img alt="Platform" src="https://img.shields.io/badge/Platform-Chromium%20DevTools-blue"></a>
  &nbsp;
  <a href="#"><img alt="Manifest" src="https://img.shields.io/badge/Manifest-V3-informational"></a>
</p>

<p align="center">
  <a href="https://fatmii.github.io/sse-devtools-panel/"><strong>Website</strong></a>
  ·
  <a href="./CHANGELOG.md"><strong>Changelog</strong></a>
  ·
  <a href="https://chromewebstore.google.com/detail/sse-devtools-panel/kffpkefnkmabnkhklmnjkihiiclggnni"><strong>Install from Chrome Web Store</strong></a>
  ·
  <a href="https://microsoftedge.microsoft.com/addons/detail/sse-devtools-panel/jmdceeplcpkajkiaiankkabblekdehmf"><strong>Install from Edge Add-ons</strong></a>
</p>

---

<p align="center">
  <img width="1400" alt="Panel overview" src="docs/assets/screenshots/panel-overview.gif">
</p>

---

# Table of contents

- [Table of contents](#table-of-contents)
- [Why you need it](#why-you-need-it)
- [What it is / is not](#what-it-is--is-not)
- [Features](#features)
  - [🎣 Stream capture](#-stream-capture)
  - [📚 Streams sidebar](#-streams-sidebar)
  - [📋 Events](#-events)
  - [📨 Request](#-request)
  - [🧠 Conversation](#-conversation)
  - [⏱ Timing](#-timing)
  - [📄 Raw](#-raw)
  - [⚡ Virtual scrolling](#-virtual-scrolling)
  - [🛠 Analysis & toolbar](#-analysis--toolbar)
  - [💾 Import / export / archives](#-import--export--archives)
  - [🌐 i18n & settings](#-i18n--settings)
- [Screenshots](#screenshots)
  - [Main workbench](#main-workbench)
  - [Night theme](#night-theme)
  - [Toolbar & More menu](#toolbar--more-menu)
  - [Demo page](#demo-page)
- [Supported AI web vendors](#supported-ai-web-vendors)
- [Quick start](#quick-start)
  - [Prerequisites](#prerequisites)
  - [Install & load](#install--load)
- [30-second demo](#30-second-demo)
- [Development](#development)
- [Limitations](#limitations)
- [Changelog](#changelog)
- [Contributing](#contributing)
- [Acknowledgments](#acknowledgments)
- [License](#license)

---

# Why you need it

Chrome Network already has an [EventStream](https://developer.chrome.com/docs/devtools/network/reference#analyze-events-in-a-stream) tab for **standard SSE** (alongside Headers / Response), so you can watch events arrive while the stream is open.

For many AI / product streams that is not enough. They are often not plain EventSource, and common pain points are:

- Most use **`fetch` + custom SSE / NDJSON / Connect+JSON**. The EventStream tab is built for standard SSE, so Network mostly shows a whole Response body without a per-event view
- **Only total request duration** — first-byte delay, chunk gaps, stalls, and reconnects are not called out on their own
- **Chat is scattered in raw frames** — thinking / content / tool calls mix in raw data, so you reassemble a reply by hand

| Scenario                                        | Chrome Network                 | SSE DevTools Panel                                |
| ----------------------------------------------- | ------------------------------ | ------------------------------------------------- |
| Standard SSE (EventSource / some fetch)         | EventStream tab on the request | Same view, plus filters, JSON tree, export        |
| AI / vendor protocols (NDJSON, Connect+JSON, …) | Mostly a whole Response body   | Profile detection + **Conversation** channels     |
| In-stream timing & stalls                       | Mostly whole-request duration  | Timing (KPI / zoom / wait-ms / types) + Stats     |
| Spec & anomalies                                | No targeted scan               | SSE Spec warnings · Anomalies                     |
| Web search / tool results                       | Buried in raw                  | Normalized `web_search` cards (queries + sources) |

---

# What it is / is not

**SSE DevTools Panel is**

- A dedicated Chromium **DevTools panel** (F12 → SSE DevTools)
- A stream debugging workbench: list · timing · request · conversation · export / replay

**SSE DevTools Panel is not**

- A replacement for the Network panel (full Headers audit still belongs in Network)
- A general packet sniffer / MITM proxy

---

# Features

- **Night theme** — toolbar switch for Light / Night / Follow DevTools (preference saved in Chrome sync; Options page unchanged)

## 🎣 Stream capture

- **Transports** — streams started with `fetch`, `EventSource`, or `XHR`
- **Formats** — SSE (`text/event-stream`), NDJSON, Connect+JSON
- **Independent view** — the panel can read stream content without changing page behavior
- **Lifecycle** — records abort, errors, close reasons, plus EventSource reconnects and `Last-Event-ID`
- **Fewer false positives** — a response appears in the sidebar only after it is confirmed as streaming content, so ordinary JSON / analytics requests are less likely to clutter the list

## 📚 Streams sidebar

- Live list of streams captured on the page: method, URL, status, event count
- Filter by URL search and transport (All / Fetch / EventSource / XHR)
- Shows matched vs total count after filtering
- Sidebar width is resizable

<img width="280" alt="Streams sidebar" src="docs/assets/screenshots/streams-sidebar.png">

## 📋 Events

Inspect stream events row by row: index, arrival time, event name, data summary.

- **Virtual scrolling** — as the list grows, only on-screen rows are drawn, so scrolling stays steadier
- Click a row to expand JSON (collapsible)
- Filter event / data with text or regex
- Column widths are resizable
- Jump to matching rows from Timing / Raw

<p align="center">
  <img width="1200" alt="Events tab" src="docs/assets/screenshots/tab-events.png">
</p>

## 📨 Request

Inspect the request for the selected stream (similar to Network):

- Request headers and body
- Common sensitive headers redacted automatically (e.g. `Authorization` / `Cookie` / `*token*` / `*api-key*`; uncommon custom names may not be covered)
- Shown together with method, URL, status, and other basics

<p align="center">
  <img width="1200" alt="Request tab" src="docs/assets/screenshots/tab-request.png">
</p>

## 🧠 Conversation

Merge stream fragments into a readable conversation, split by channel:

| Channel      | What you see                                            |
| ------------ | ------------------------------------------------------- |
| **Content**  | Final answer                                            |
| **Thinking** | Thinking / deep-search process                          |
| **Tools**    | Function calls; web search becomes query + source cards |
| **Meta**     | Finish reason, usage, model, protocol type, and more    |

- Top chips show the detected protocol and site hint
- If the guessed protocol is wrong, change **Profile:** on the Conversation toolbar. The stream is assembled again with the one you picked. **Auto** guesses once more. Anthropic is not in the list, because that format cannot be turned into a conversation yet
- Tool cards are collapsible; web search shows query chips and result lists (title / URL / snippet)
- **Virtual scrolling** — longer Content / Thinking text is not dumped into the page all at once
- One-click copy for the current channel
- Most major Chinese AI web apps and OpenAI-compatible APIs can be merged (see the [support matrix](#supported-ai-web-vendors) below)

<p align="center">
  <img width="1200" alt="Conversation content" src="docs/assets/screenshots/tab-conversation-content.png">
</p>

<p align="center">
  <img width="1200" alt="Conversation thinking" src="docs/assets/screenshots/tab-conversation-think.png">
</p>

<p align="center">
  <img width="1200" alt="Conversation tools · web search" src="docs/assets/screenshots/tab-conversation-tools.png">
</p>

DeepSeek web example — Conversation merges thinking / content / search while the page streams:

<p align="center">
  <img width="1200" alt="DeepSeek conversation" src="docs/assets/screenshots/deepseek-conversation.gif">
</p>

If the protocol guess is wrong, pick another one on Conversation and the stream is assembled again:

<p align="center">
  <img width="1200" alt="Override the conversation profile" src="docs/assets/screenshots/conversation-profile.gif">
</p>

## ⏱ Timing

Use Timing to see when events arrived, how long gaps lasted, and where the stream stalled. The **Stall** field on the Timing toolbar sets the threshold (default 400 ms) and applies immediately:

- **KPI strip** — event count, duration, max gap, reconnects at a glance
- **Arrival + wait tracks** — density (Canvas LOD) on top, wait-ms over time below; scroll to zoom, drag to pan, Fit + minimap
- **Phase bands** — TTFT / steady / stall / done under the arrival track
- **Stall & reconnect pins** — top stalls and reconnects pinned on the track; click to open Events
- **Longest waits** — top waits by duration, then reconnects; click a row to jump
- **Gap histogram** — distribution of adjacent waits; click a bin to drill in
- **By event type** — one row per SSE `event` type with show/hide filters (synced to the same time window)
- Click ticks / pins / rows → jump to the matching Events row

<p align="center">
  <em>Timing — KPIs, arrival + wait tracks, gap histogram</em><br/>
  <img width="1200" alt="Timing tab: tracks and KPIs" src="docs/assets/screenshots/tab-timing.png">
</p>

<p align="center">
  <em>Timing — longest waits and by event type</em><br/>
  <img width="1200" alt="Timing tab: waits and event types" src="docs/assets/screenshots/tab-timing-lists.png">
</p>

DeepSeek stream in Timing — arrival cadence and stalls while the reply is still coming in:

<p align="center">
  <img width="1200" alt="DeepSeek timing" src="docs/assets/screenshots/deepseek-timing.gif">
</p>

## 📄 Raw

View the stream text so you can compare it with Events / Conversation:

- Full text rebuilt from parsed events
- **Virtual scrolling** — longer Raw text stays steadier to scroll
- One-click copy

## ⚡ Virtual scrolling

While you debug a stream, the event list grows with each chunk, and Conversation / Raw can hold longer text. Drawing everything at once makes the panel feel heavy.

Events, Conversation (Content / Thinking), and Raw use virtual scrolling: off-screen content is drawn only when you scroll to it. The scrollbar still matches the full length, and live streams can stay pinned to the latest chunk.

<p align="center">
  <img width="1200" alt="Virtual scrolling" src="docs/assets/screenshots/virtual-scrolling.gif">
</p>

## 🛠 Analysis & toolbar

| Capability         | Description                                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Pause / Resume** | Pauses UI refresh only; capture keeps running; resume refreshes list & detail                                                                                                                                                                                      |
| **Stats**          | First-byte latency, duration, avg / max gap, events per second, and more                                                                                                                                                                                           |
| **Anomalies**      | Empty `data`, JSON that did not parse, duplicate ids, one very large chunk, and waits between events that exceed the Timing limit (400 ms unless you change it). **N anomalies** under that stream opens only that stream; **More → Anomalies** lists every stream |
| **Spec**           | SSE-spec hints for fields, newlines, BOM, and related issues                                                                                                                                                                                                       |
| **Search All**     | Global search across streams                                                                                                                                                                                                                                       |
| **Clear**          | Clears streams captured in the current session                                                                                                                                                                                                                     |
| **Settings**       | Opens the options page (language, etc.)                                                                                                                                                                                                                            |

With the panel focused and the cursor outside a text field, `P` pauses or resumes the UI, `/` opens Search All, and `E` exports the selected stream as JSON. `1`–`5` switch Events, Request, Conversation, Timing, and Raw. While the event drawer is open, `←` / `→` move between events, and `Esc` closes menus. The full list is under **More → Shortcuts**, or press `?`.

A stream with problems shows **N anomalies** under its time on the left. Click it to see only that stream, then click a row to jump to the event:

<p align="center">
  <img width="1200" alt="Open a stream anomaly scan from the sidebar" src="docs/assets/screenshots/stream-anomalies.gif">
</p>

<p align="center">
  <img width="1200" alt="Stats" src="docs/assets/screenshots/dialog-stats.png">
</p>

## 💾 Import / export / archives

- **Export** — JSON, CSV, `.sse` text, or HAR 1.2
- **Import** — load a stream JSON, a HAR whose response body was kept, or a `.sse` file. **More → Paste raw** rebuilds a stream from pasted SSE, NDJSON, or Connect+JSON text
- **Save / Archives** — save the selected stream locally and open it again later

## 🌐 i18n & settings

- UI supports Chinese and English
- Options page: follow the browser language, or pin one language

---

# Screenshots

## Main workbench

Pick a stream in the sidebar; switch Events / Request / Conversation / Timing / Raw on the right.

<p align="center">
  <img width="1400" alt="Main workbench" src="docs/assets/screenshots/main-workbench.png">
</p>

## Night theme

Same workbench in Night — switch Light / Night / Follow DevTools from the toolbar.

<p align="center">
  <img width="1400" alt="Night theme workbench" src="docs/assets/chrome-web-store/05-night.png">
</p>

## Toolbar & More menu

Common actions live in the top bar: import, export, archives, Stats, pause, clear. Anomalies, Spec, global search, and settings are under **More**.

<p align="center">
  <img width="1000" alt="Toolbar" src="docs/assets/screenshots/toolbar.png">
</p>

## Demo page

The local demo can start an SSE stream in one click, so you can confirm the extension is working.

<p align="center">
  <img width="1000" alt="Demo page" src="docs/assets/screenshots/demo-page.png">
</p>

**Fetch SSE 10k** — stress a long stream and watch Events stay responsive with virtual scrolling:

<p align="center">
  <img width="1200" alt="Demo page Fetch SSE 10k" src="docs/assets/screenshots/demo-page-10k.gif">
</p>

---

# Supported AI web vendors

Conversation merges content by protocol profile. Currently supported:

| Profile             | Typical site / shape    | Notes                                              |
| ------------------- | ----------------------- | -------------------------------------------------- |
| `openai-compatible` | OpenAI-compatible APIs  | Content / thinking / tool calls                    |
| `deepseek-web`      | DeepSeek web            | Thinking + content; search tools                   |
| `doubao-web`        | Doubao web              | Split thinking / content; deduped sources          |
| `kimi-web`          | Kimi                    | Thinking / content / search                        |
| `qwen-web`          | Qwen web                | Plan thinking / deep thinking / search             |
| `chatglm-web`       | ChatGLM / Zhipu Qingyan | Thinking / content / search results                |
| `yuanbao-web`       | Tencent Yuanbao         | Deep-search thinking + sources                     |
| `anthropic`         | Anthropic-style SSE     | Profile detection only — no Conversation merge yet |
| `generic`           | Unrecognized            | Events / Timing / Raw still work                   |

> Site formats change often. If Conversation is empty or the tool cards look wrong, pick a protocol from **Profile:** on Conversation and assemble the stream again. If it is still wrong, export Raw or JSON and include the URL.  
> Sites not listed here are adapted after we have a real sample.  
> CI regression samples: [`fixtures/vendors/`](./fixtures/vendors/).

---

# Quick start

### Prerequisites

- Node.js 20+ (`engines`; CI uses Node.js 22)
- [pnpm](https://pnpm.io) 10.x (see the `packageManager` field)
- A Chromium-based browser (Chrome / Edge / …)

### Install & load

**Recommended:** install from the [Chrome Web Store](https://chromewebstore.google.com/detail/sse-devtools-panel/kffpkefnkmabnkhklmnjkihiiclggnni) or [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/sse-devtools-panel/jmdceeplcpkajkiaiankkabblekdehmf), then open your page → <kbd>F12</kbd> → **SSE DevTools** → **refresh the page** before triggering a stream.

**From source** (development / local build):

```bash
git clone https://github.com/FatMii/sse-devtools-panel.git
cd sse-devtools-panel
pnpm i
pnpm build
```

1. Open `chrome://extensions` or `edge://extensions` and enable **Developer mode**
2. **Load unpacked** → select the repo’s **`dist/`** folder
3. Open the target site → <kbd>F12</kbd> → **SSE DevTools**
4. **Refresh the page**, then trigger a streaming API (the extension must be active at page load)

While coding, use `pnpm dev` for watch builds, then click **Reload** on the extensions page.

More collaboration notes: [CONTRIBUTING.md](./CONTRIBUTING.md).

---

# 30-second demo

```bash
pnpm build && pnpm demo
```

1. Open <http://127.0.0.1:8765>
2. Confirm the extension is loaded → open DevTools → **SSE DevTools**
3. **Refresh the demo page** → try **Fetch SSE**, **EventSource**, **XHR SSE**, **Fetch NDJSON**, **Fetch SSE (JSON CT)**, or **EventSource onping**
4. A stream should appear in the sidebar; Events / Conversation / Timing / Raw tabs should have data

---

# Development

```bash
pnpm build        # typecheck + bundle into dist/
pnpm dev          # watch build
pnpm typecheck
pnpm lint
pnpm format
pnpm test         # Vitest unit tests (src/**/__tests__/**/*.test.ts)
pnpm test:watch   # Vitest watch mode
```

| Path                         | Role                                                      |
| ---------------------------- | --------------------------------------------------------- |
| `src/content/inject/`        | Page-side capture: fetch / EventSource / XHR patches      |
| `src/content/inject-main.ts` | Inject entry (loads the patches above)                    |
| `src/content/bridge.ts`      | Forwards captured data into the extension                 |
| `src/background.ts`          | Extension background message relay                        |
| `src/devtools/`              | DevTools panel registration                               |
| `src/panel/`                 | Panel UI (`core` / `views` / `features` / `widgets`)      |
| `src/shared/`                | Shared parsers, timing, Spec, export, and related helpers |
| `src/shared/ai-merge/`       | Conversation merge (per-vendor profiles)                  |
| `src/options/`               | Options page                                              |
| `_locales/`                  | UI strings (`en` / `zh_CN`)                               |
| `demo/`                      | Local demo server                                         |
| `scripts/`                   | Build and test scripts                                    |

Before opening a PR, run:

```bash
pnpm format:check && pnpm lint && pnpm test && pnpm typecheck && pnpm build
```

---

# Limitations

- Chromium DevTools only (Chrome / Edge / …); no Firefox / Safari panel yet
- Requests started inside a page Service Worker are not captured
- Some deeper streaming API patterns may be missed; open an Issue with repro steps if you hit one
- How we decide a response is a stream: first check the response `Content-Type` for real stream types (`text/event-stream`, NDJSON, Connect+JSON). Many AI gateways mislabel or omit it — the body is still SSE, but the header says `application/json` / `text/plain`, or there is no `Content-Type` at all. In those cases we also look at the request: `Accept: text/event-stream`, a JSON body with `"stream": true`, or `?stream=true` on the URL. The demo button **Fetch SSE (JSON CT)** is that case (JSON response header + `stream: true` in the body). Ordinary JSON APIs without those hints are still ignored. If the request already has those stream hints, a row appears in the Streams list immediately while the response is still pending; a provisional row is removed if the response turns out not to be a stream
- Conversation depends on each site’s private protocol and may need updates after site changes
- If the SSE panel opens after a stream already started, the background service worker replays a recent buffer (up to ~2 000 messages / ~16 MB per tab). Older traffic may be dropped when the cap is hit; an extension service-worker restart can still clear the buffer

---

# Changelog

Release history lives in [CHANGELOG.md](./CHANGELOG.md) (Keep a Changelog). Tagged builds and offline zips are on [GitHub Releases](https://github.com/FatMii/sse-devtools-panel/releases).

---

# Contributing

Issues and PRs are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

When reporting a bug, include repro steps, Chrome version, target URL, and whether the local demo reproduces it. For Conversation issues, attach Raw or exported JSON (redacted is fine).

For vendor adaptations, please include a real sample so we can match protocol changes.

---

# Acknowledgments

- **UI icons** — adapted from [Lucide](https://lucide.dev) ([ISC](https://lucide.dev/license)). New icons should also come from Lucide; see [CONTRIBUTING.md](./CONTRIBUTING.md).
- **Onboarding tour** — [driver.js](https://driverjs.com) ([MIT](https://github.com/kamranahmedse/driver.js/blob/master/license)).
- **Platform** — built as a Chromium DevTools extension.
- **Protocols** — SSE follows the [HTML Living Standard](https://html.spec.whatwg.org/multipage/server-sent-events.html); Connect+JSON framing follows the [Connect protocol](https://connectrpc.com/docs/protocol).

---

# License

This project is released under the **[MIT](./LICENSE)** license.
