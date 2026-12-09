const CODE_TERMS = [
  "Fetch SSE in iframe",
  "Connect+JSON",
  "HAR 1.2",
  "NDJSON",
  "Timeline",
  "Timing",
  "Request",
  "SSE",
  "HAR",
];

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** Inline code for technical names, and keycaps for ?, P, and 1-5. */
export function renderReleaseText(text: string): string {
  let html = escapeHtml(text);
  const slots: string[] = [];
  const park = (markup: string): string => {
    const token = `\u0000${slots.length}\u0000`;
    slots.push(markup);
    return token;
  };

  for (const term of CODE_TERMS) {
    const safe = escapeHtml(term);
    html = html.replaceAll(safe, () => park(`<code class="pulse-code">${safe}</code>`));
  }

  html = html.replaceAll("1-5", () => park("<kbd>1-5</kbd>"));
  html = html.replaceAll("?", () => park("<kbd>?</kbd>"));
  html = html.replace(/(^|[^A-Za-z0-9])P(?![A-Za-z0-9])/g, (_match, prefix: string) => {
    return `${prefix}${park("<kbd>P</kbd>")}`;
  });

  return html.replace(/\u0000(\d+)\u0000/g, (_match, index: string) => slots[Number(index)] ?? "");
}
