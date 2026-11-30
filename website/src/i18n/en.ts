import type { UI } from "./types";

export const en: UI = {
  meta: {
    title: "SSE DevTools Panel — SSE / EventSource / NDJSON Debugger for Chrome & Edge",
    description:
      "SSE DevTools Panel is a Chrome and Edge DevTools extension for SSE, EventSource, and NDJSON. It captures streams on the page and shows the content, timing, and conversation event by event.",
    keywords:
      "SSE DevTools Panel, SSE debugger, EventSource, NDJSON, Chrome DevTools, Edge DevTools, streaming debug, AI chat stream, Server-Sent Events",
  },
  nav: {
    features: "Features",
    whatsNew: "What's new",
    install: "Get extension",
    themeDark: "Dark",
    themeLight: "Light",
    switchLang: "中文",
  },
  hero: {
    eyebrow: "Chrome & Edge DevTools · SSE / NDJSON",
    title: "Debug SSE streams in DevTools",
    lead: "Captures SSE / NDJSON on the page, then shows the content, timing, and conversation event by event in DevTools.",
    ctaDemo: "See demo",
    proofLabel: "Product highlights",
    proofOpenSource: "open source",
    proofLocal: "local processing",
    proofExtension: "extension",
    maintained: "Actively maintained",
  },
  pulse: {
    live: "Actively maintained",
    changelogCta: "Read the Changelog",
    releasesCta: "GitHub Releases",
  },
  heroDemo: {
    ariaLabel: "Product demo",
    windowUrl: "F12 → SSE DevTools · /api/stream",
    imageAlt: "SSE DevTools Panel overview: Streams list, Timing, and event details",
  },
  pain: {
    title: "Why you need it",
    items: [
      {
        title: "Network does not cover these streams",
        body: "The EventStream tab is mainly for standard SSE. A lot of AI streams use fetch, with NDJSON or Connect+JSON as the body. Network usually shows the whole response, not one event at a time.",
      },
      {
        title: "Only the total duration",
        body: "Time to first byte, gaps between chunks, stalls, and reconnects all sit inside the total request time. Network does not list them separately.",
      },
      {
        title: "The reply is mixed into raw frames",
        body: "Thinking, content, and tool calls are mixed into the raw data. Conversation merges them into separate channels.",
      },
    ],
  },
  features: {
    title: "Debug streams in DevTools",
    subtitle: "Install it, then inspect SSE / NDJSON event by event.",
    tagsAria: (title) => `Capabilities for ${title}`,
    items: [
      {
        num: "01",
        title: "Events, one by one",
        description: "Captures fetch, EventSource, and XHR, and groups them by stream.",
        image: "tab-events.png",
        alt: "Events tab listing streamed events in order",
        tags: ["Events", "Streams", "NDJSON"],
      },
      {
        num: "02",
        title: "Timing for the stream",
        description:
          "Shows arrival density, wait time, phase bands, and stall markers, with a row per event type. Change the stall threshold on the toolbar. The default is 400 ms.",
        image: "tab-timing.png",
        alt: "Timing tab with arrival density, wait-ms track, and stall pins",
        tags: ["Timing", "TTFT", "Zoom"],
      },
      {
        num: "03",
        title: "Conversation merged by channel",
        description: "Thinking, content, and tool calls are shown in separate channels.",
        image: "tab-conversation-content.png",
        alt: "Conversation tab showing merged assistant content",
        tags: ["Conversation", "AI Web"],
      },
    ],
  },
  spotlight: {
    ariaLabel: "More capabilities",
    items: [
      {
        title: "Open F12 and debug",
        description:
          "No proxy, and no changes to the page. After install, open DevTools and debug SSE / NDJSON there.",
        image: "main-workbench.png",
        alt: "SSE DevTools main workbench",
        tags: ["DevTools", "MV3"],
      },
      {
        title: "Live site chats can be merged by channel",
        description:
          "On sites such as DeepSeek, thinking, content, and search are merged into channels while the stream runs.",
        image: "deepseek-conversation.gif",
        alt: "DeepSeek page with Conversation merge demo",
        tags: ["Conversation", "DeepSeek", "AI Web"],
      },
      {
        title: "The protocol starts on Auto, and you can change it",
        description:
          "The protocol picker on Conversation detects the format for you; when it guesses wrong, pick another profile and the whole stream is re-merged. Back on Auto, it detects again.",
        image: "conversation-profile.gif",
        alt: "Picking a protocol on Conversation and assembling the stream again",
        tags: ["Conversation", "Profile"],
      },
      {
        title: "Streams with problems are marked",
        description:
          "Only a stream with problems shows “N anomalies” under its time, where N is the count. Open it to list that stream only, then click a row to jump to the event. A wait longer than the stall threshold counts too. More → Anomalies scans every stream.",
        image: "stream-anomalies.gif",
        alt: "Opening one stream’s problems from the sidebar and jumping to the event",
        tags: ["Anomalies", "Timing"],
      },
      {
        title: "Long streams use virtual scrolling",
        description: "Events, Conversation, and Raw render only the rows currently on screen.",
        image: "virtual-scrolling.gif",
        alt: "Virtual scrolling demo with many events",
        tags: ["Virtual scroll", "Events", "Raw"],
      },
      {
        title: "Night theme",
        description:
          "The toolbar can switch between Light, Night, and Follow DevTools. The choice is saved in Chrome sync.",
        image: "night-theme.png",
        alt: "SSE DevTools night theme workbench",
        tags: ["Night", "Theme"],
      },
      {
        title: "Request details in one place",
        description:
          "Request shows the method, status, Content-Type, and headers. Sensitive fields are redacted.",
        image: "tab-request.png",
        alt: "Request tab showing headers and basics",
        tags: ["Request", "Headers"],
      },
      {
        title: "Stats for the stream",
        description:
          "You can check time to first byte, duration, average gap, max gap, and events per second, alongside Anomalies and Spec.",
        image: "dialog-stats.png",
        alt: "Stats dialog with stream performance metrics",
        tags: ["Stats", "Anomalies"],
      },
    ],
  },
  faq: {
    title: "FAQ",
    subtitle: "More detail is in the GitHub README.",
    footPrefix: "More features and screenshots:",
    footLink: "GitHub README",
    items: [
      {
        question: "Which browsers are supported?",
        answer:
          "Chromium-based browsers (Chrome, Edge, etc.) with Manifest V3 and DevTools extensions. After install, open F12 and select the SSE DevTools tab.",
      },
      {
        question: "How do I install the offline zip?",
        answerHtml:
          'Download the <a href="#install-offline">offline zip</a> → extract → open <code>chrome://extensions</code> → enable Developer mode → Load unpacked → select the <code>dist/</code> folder.',
      },
      {
        question: "Is my data uploaded?",
        answer:
          "No. The extension parses and displays streams locally. In developer mode, Chrome may warn that the extension is unverified. That warning is expected.",
      },
      {
        question: "How is this different from the Network panel?",
        answer:
          "Network shows the whole request. SSE DevTools splits it into events, and supports conversation merge, timing, and time to first byte for AI chats and NDJSON.",
      },
      {
        question: "Are there keyboard shortcuts?",
        answer:
          "Yes. They work when the panel has focus and the cursor is not in a text field. Press ? for the full list: P pauses or resumes refresh, 1–5 switch Events, Request, Conversation, Timing, and Raw, / opens Search All, E exports the current stream as JSON, ← → move through the event drawer, and Esc closes menus. The same list is under More → Shortcuts.",
      },
    ],
  },
  install: {
    title: "Get the extension",
    subtitle: "Pick one path. Use the offline zip if the store is unreachable.",
    storeTitle: "Chrome Web Store",
    storeBody: "If you can open Google, this is a one-click install.",
    storeCta: "Install from Chrome",
    edgeTitle: "Microsoft Edge Add-ons",
    edgeBody: "One-click install for Edge users from the official Add-ons store.",
    edgeCta: "Install from Edge",
    offlineTitle: "Offline zip",
    offlineBadge: "No store needed",
    offlineBody:
      "Download zip → extract → open <code>chrome://extensions</code> or <code>edge://extensions</code> → enable Developer mode → Load unpacked <code>dist/</code>.",
    offlineCta: (version) => `Download v${version} offline zip`,
    footPrefix: "Developers can also build from",
    footReleases: "GitHub Releases",
    footSuffix:
      ". The browser may warn about an unverified extension in developer mode; all data stays on your machine.",
  },
  footer: {
    readme: "README",
    changelog: "Changelog",
    privacy: "Privacy",
    personal: "Personal open-source project. The extension is free; this site is non-commercial.",
  },
  privacy: {
    title: "Privacy",
    updated: "Last updated: 2026-08-08",
    sections: [
      {
        heading: "Data the extension handles",
        paragraphs: [
          "SSE DevTools Panel is a Chromium DevTools extension (Chrome and Edge) for debugging SSE, EventSource, NDJSON, and Connect+JSON streams. The data below stays on your machine unless you export or copy it. The extension does not upload it to a server.",
        ],
      },
      {
        heading: "Shown in the local panel",
        paragraphs: [
          "Streaming response bodies the page already received, plus request metadata when available: URL, method, status, Content-Type, and transport.",
          "Request and response headers are redacted for common sensitive names such as Authorization, Cookie, and headers matching token or api-key. Redaction follows known names and may miss custom headers.",
          "Request bodies are kept as a text preview. Very large payloads are truncated in the UI and marked. Events, timing, raw text, and conversation views are derived locally from that same data.",
        ],
      },
      {
        heading: "Stored on the device",
        paragraphs: [
          "Language and UI preferences use chrome.storage. A stream is written to local IndexedDB only when you explicitly save it, and that archive can include the same kinds of data listed above.",
          "JSON, CSV, fixture export, and Copy include whatever is in the selected record. Remove secrets before sharing an export.",
        ],
      },
      {
        heading: "What it does not do",
        paragraphs: [
          "There is no backend that collects extension data. Data is not sold and is not used for advertising. The extension does not intentionally read passwords from login forms; request previews only reflect streaming fetch, XHR, or EventSource calls the page already sends.",
          "The storage permission keeps preferences and optional local archives on the device. Host access is required to observe streams on the page you are debugging. Captured data stays in the local panel unless you save or export it.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: ["For privacy questions, open an issue on the GitHub repository."],
      },
    ],
  },
};
