import { ConnectJsonParser } from "./connect-json-parser";
import { NdjsonParser } from "./ndjson-parser";
import { SseParser, type ParsedSseEvent } from "./sse-parser";
import { latestEventIdFromEvents } from "./stream-close";
import {
  buildStreamExportPayload,
  parseStreamExportJson,
  type StreamExportBody,
} from "./stream-snapshot";
import type { StreamKind, StreamRecord } from "./types";

const HAR_CREATOR = { name: "SSE DevTools Panel", version: "1.5.0" };

/** HAR 1.2 custom field. Other tools ignore it; our importer uses it for an exact round trip. */
const EVENTSTREAM_FIELD = "_eventstream";

export type RawStreamKindChoice = "auto" | StreamKind;

type HarNameValue = { name: string; value: string };

type HarContent = {
  size: number;
  mimeType: string;
  text?: string;
  encoding?: string;
};

type HarEntry = {
  startedDateTime: string;
  time: number;
  request: {
    method: string;
    url: string;
    httpVersion: string;
    cookies: [];
    headers: HarNameValue[];
    queryString: HarNameValue[];
    headersSize: number;
    bodySize: number;
    postData?: { mimeType: string; text: string };
  };
  response: {
    status: number;
    statusText: string;
    httpVersion: string;
    cookies: [];
    headers: HarNameValue[];
    content: HarContent;
    redirectURL: string;
    headersSize: number;
    bodySize: number;
  };
  cache: Record<string, never>;
  timings: {
    blocked: number;
    dns: number;
    connect: number;
    send: number;
    wait: number;
    receive: number;
    ssl: number;
  };
  [EVENTSTREAM_FIELD]: StreamExportBody;
};

export type HarLog = {
  log: {
    version: "1.2";
    creator: { name: string; version: string };
    entries: HarEntry[];
  };
};

function utf8Size(text: string): number {
  return new TextEncoder().encode(text).length;
}

function mimeForKind(kind: StreamKind): string {
  if (kind === "ndjson") return "application/x-ndjson";
  if (kind === "connect-json") return "application/connect+json";
  return "text/event-stream";
}

function recordToHarHeaders(
  headers: Record<string, string> | undefined,
  ensure?: HarNameValue,
): HarNameValue[] {
  const list = Object.entries(headers ?? {}).map(([name, value]) => ({ name, value }));
  if (ensure && !list.some((item) => item.name.toLowerCase() === ensure.name.toLowerCase())) {
    list.push(ensure);
  }
  return list;
}

function queryFromUrl(url: string): HarNameValue[] {
  try {
    const params = new URL(url).searchParams;
    return [...params].map(([name, value]) => ({ name, value }));
  } catch {
    return [];
  }
}

function guessPostMime(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return "application/json";
  return "text/plain";
}

/** HAR 1.2 document for one captured stream. */
export function buildStreamHar(record: StreamRecord): HarLog {
  const embedded = buildStreamExportPayload(record).stream;
  const duration =
    record.endedAt != null
      ? Math.max(0, record.endedAt - record.startedAt)
      : Math.max(0, record.metrics?.durationMs ?? 0);
  const wait = Math.max(0, record.metrics?.ttftMs ?? 0);
  const receive = Math.max(0, duration - wait);
  const mime = record.contentType || mimeForKind(record.streamKind);
  const rawBytes = utf8Size(record.raw);
  const post = record.requestPayloadPreview;
  const postBytes = post ? utf8Size(post) : 0;

  return {
    log: {
      version: "1.2",
      creator: { ...HAR_CREATOR },
      entries: [
        {
          startedDateTime: new Date(record.startedAt).toISOString(),
          time: wait + receive,
          request: {
            method: record.method || "GET",
            url: record.url,
            httpVersion: "HTTP/1.1",
            cookies: [],
            headers: recordToHarHeaders(record.requestHeaders),
            queryString: queryFromUrl(record.url),
            headersSize: -1,
            bodySize: post ? postBytes : 0,
            ...(post ? { postData: { mimeType: guessPostMime(post), text: post } } : {}),
          },
          response: {
            status: record.status ?? 0,
            statusText: record.statusText ?? "",
            httpVersion: "HTTP/1.1",
            cookies: [],
            headers: recordToHarHeaders(record.responseHeaders, {
              name: "content-type",
              value: mime,
            }),
            content: {
              size: rawBytes,
              mimeType: mime,
              text: record.raw,
            },
            redirectURL: "",
            headersSize: -1,
            bodySize: rawBytes,
          },
          cache: {},
          timings: {
            blocked: -1,
            dns: -1,
            connect: -1,
            send: 0,
            wait,
            receive,
            ssl: -1,
          },
          [EVENTSTREAM_FIELD]: embedded,
        },
      ],
    },
  };
}

export function buildStreamHarText(record: StreamRecord): string {
  return `${JSON.stringify(buildStreamHar(record), null, 2)}\n`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function kindFromMime(mime: string | undefined): StreamKind | undefined {
  if (!mime) return undefined;
  const value = mime.toLowerCase();
  if (value.includes("text/event-stream")) return "sse";
  if (value.includes("ndjson") || value.includes("jsonl") || value.includes("x-json-stream")) {
    return "ndjson";
  }
  if (value.includes("connect")) return "connect-json";
  return undefined;
}

function looksLikeSse(text: string): boolean {
  return /(?:^|\n)\s*(?:data|event):/.test(text);
}

function looksLikeNdjson(text: string): boolean {
  const lines = text
    .split(/\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 20);
  if (lines.length < 2) return false;
  return lines.every((line) => {
    if (!line.startsWith("{") && !line.startsWith("[")) return false;
    try {
      JSON.parse(line);
      return true;
    } catch {
      return false;
    }
  });
}

function detectKind(text: string, mime?: string): StreamKind | undefined {
  return (
    kindFromMime(mime) ??
    (looksLikeSse(text) ? "sse" : looksLikeNdjson(text) ? "ndjson" : undefined)
  );
}

function headerValue(
  headers: Record<string, string> | undefined,
  name: string,
): string | undefined {
  if (!headers) return undefined;
  const found = Object.entries(headers).find(([key]) => key.toLowerCase() === name.toLowerCase());
  return found?.[1];
}

function harHeadersToRecord(headers: unknown): Record<string, string> | undefined {
  if (!Array.isArray(headers)) return undefined;
  const out: Record<string, string> = {};
  for (const item of headers) {
    if (!isRecord(item) || typeof item.name !== "string" || typeof item.value !== "string")
      continue;
    if (!item.name) continue;
    out[item.name] = out[item.name] ? `${out[item.name]}, ${item.value}` : item.value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function decodeHarText(content: Record<string, unknown>): string | undefined {
  if (typeof content.text !== "string" || content.text.length === 0) return undefined;
  if (content.encoding === "base64") {
    const binary = atob(content.text);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  return content.text;
}

function parseBodyEvents(raw: string, kind: StreamKind): ParsedSseEvent[] {
  const parser =
    kind === "ndjson"
      ? new NdjsonParser()
      : kind === "connect-json"
        ? new ConnectJsonParser()
        : new SseParser();
  const events = [...parser.push(raw), ...parser.flush()];
  if (events.length > 0) return events;
  return [{ index: 0, event: "message", data: raw, raw }];
}

function stampEvents(
  events: ParsedSseEvent[],
  startedAt: number,
  durationMs: number,
): StreamExportBody["events"] {
  const last = events.length - 1;
  return events.map((ev, index) => ({
    index: ev.index,
    id: ev.id,
    event: ev.event,
    data: ev.data,
    retry: ev.retry,
    raw: ev.raw,
    receivedAt:
      last > 0 && durationMs > 0
        ? startedAt + Math.round((durationMs * index) / last)
        : startedAt + index,
  }));
}

function urlFromFilename(filename: string | undefined): string {
  const base = filename?.split(/[/\\]/).pop()?.trim();
  if (!base) return "imported://paste";
  return `imported://local/${encodeURIComponent(base)}`;
}

/** Rebuild a stream body from raw SSE / NDJSON / Connect+JSON text. */
export function streamBodyFromRawText(options: {
  raw: string;
  url?: string;
  method?: string;
  kind?: RawStreamKindChoice;
  contentType?: string;
  startedAt?: number;
  durationMs?: number;
  status?: number;
  statusText?: string;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestPayloadPreview?: string;
}): StreamExportBody {
  const raw = options.raw;
  if (!raw.trim()) throw new Error("No stream text");
  const explicit = options.kind && options.kind !== "auto" ? options.kind : undefined;
  const kind = explicit ?? detectKind(raw, options.contentType) ?? "sse";
  const startedAt = options.startedAt ?? Date.now();
  const durationMs = Math.max(0, options.durationMs ?? 0);
  const events = stampEvents(parseBodyEvents(raw, kind), startedAt, durationMs);
  const contentType = options.contentType || mimeForKind(kind);
  return {
    requestId: "imported",
    url: options.url?.trim() || "imported://paste",
    method: options.method?.trim() || "GET",
    status: options.status,
    statusText: options.statusText,
    contentType,
    requestHeaders: options.requestHeaders,
    responseHeaders: options.responseHeaders,
    requestPayloadPreview: options.requestPayloadPreview,
    transport: "fetch",
    streamKind: kind,
    startedAt,
    endedAt: durationMs > 0 ? startedAt + durationMs : undefined,
    streamStatus: "done",
    closeReason: "complete",
    lastEventId: latestEventIdFromEvents(events),
    raw,
    events,
  };
}

function postDataText(postData: unknown): string | undefined {
  if (!isRecord(postData)) return undefined;
  if (typeof postData.text === "string" && postData.text) return postData.text;
  if (!Array.isArray(postData.params)) return undefined;
  const parts = postData.params
    .filter(
      (item): item is Record<string, unknown> => isRecord(item) && typeof item.name === "string",
    )
    .map((item) => `${item.name}=${typeof item.value === "string" ? item.value : ""}`);
  return parts.length > 0 ? parts.join("&") : undefined;
}

function embeddedBody(entry: Record<string, unknown>): StreamExportBody | undefined {
  const embedded = entry[EVENTSTREAM_FIELD];
  if (!isRecord(embedded)) return undefined;
  try {
    return parseStreamExportJson(JSON.stringify(embedded));
  } catch {
    return undefined;
  }
}

function entryToRebuiltBody(entry: Record<string, unknown>): StreamExportBody | undefined {
  const response = isRecord(entry.response) ? entry.response : undefined;
  const content = response && isRecord(response.content) ? response.content : undefined;
  const text = content ? decodeHarText(content) : undefined;
  if (text == null) return undefined;

  const request = isRecord(entry.request) ? entry.request : undefined;
  const responseHeaders = harHeadersToRecord(response?.headers);
  const mime =
    (typeof content?.mimeType === "string" && content.mimeType) ||
    headerValue(responseHeaders, "content-type");
  const startedAt =
    typeof entry.startedDateTime === "string" ? Date.parse(entry.startedDateTime) : NaN;
  const start = Number.isFinite(startedAt) ? startedAt : Date.now();
  const durationMs = typeof entry.time === "number" && entry.time > 0 ? entry.time : 0;
  const status = typeof response?.status === "number" ? response.status : undefined;

  return streamBodyFromRawText({
    raw: text,
    url: request && typeof request.url === "string" ? request.url : "imported://har",
    method: request && typeof request.method === "string" ? request.method : "GET",
    kind: detectKind(text, mime) ?? "auto",
    contentType: mime,
    startedAt: start,
    durationMs,
    status: status && status > 0 ? status : undefined,
    statusText: typeof response?.statusText === "string" ? response.statusText : undefined,
    requestHeaders: harHeadersToRecord(request?.headers),
    responseHeaders,
    requestPayloadPreview: postDataText(request?.postData),
  });
}

function isStreamSignal(body: StreamExportBody): boolean {
  if (kindFromMime(body.contentType)) return true;
  if (looksLikeSse(body.raw)) return true;
  return looksLikeNdjson(body.raw);
}

function bodiesFromHar(root: Record<string, unknown>): StreamExportBody[] {
  const log = root.log;
  if (!isRecord(log) || !Array.isArray(log.entries)) {
    throw new Error("HAR log has no entries");
  }

  const streams: StreamExportBody[] = [];
  const plain: StreamExportBody[] = [];
  let sawText = false;

  for (const item of log.entries) {
    if (!isRecord(item)) continue;
    const embedded = embeddedBody(item);
    if (embedded) {
      streams.push(embedded);
      continue;
    }
    const rebuilt = entryToRebuiltBody(item);
    if (!rebuilt) continue;
    sawText = true;
    if (isStreamSignal(rebuilt)) streams.push(rebuilt);
    else plain.push(rebuilt);
  }

  if (streams.length > 0) return streams;
  if (plain.length === 1) return plain;
  if (!sawText) throw new Error("HAR has no response body");
  throw new Error("HAR has no stream response body");
}

function isHarRoot(root: Record<string, unknown>): boolean {
  return isRecord(root.log) && Array.isArray(root.log.entries);
}

/**
 * Turn an imported file into one or more stream bodies.
 * Accepts our JSON export, HAR 1.2 (ours or a foreign log that kept the body), `.sse`, or raw text.
 */
export function importBodiesFromText(text: string, filename = ""): StreamExportBody[] {
  const name = filename.trim().toLowerCase();
  if (name.endsWith(".sse")) {
    return [streamBodyFromRawText({ raw: text, url: urlFromFilename(filename) })];
  }

  const trimmed = text.trim();
  if (!trimmed) throw new Error("Empty file");

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    if (name.endsWith(".json") || name.endsWith(".har")) throw new Error("Invalid JSON");
    return [streamBodyFromRawText({ raw: text, url: urlFromFilename(filename) })];
  }

  if (isRecord(parsed) && isHarRoot(parsed)) return bodiesFromHar(parsed);

  if (isRecord(parsed)) {
    try {
      return [parseStreamExportJson(trimmed)];
    } catch (err) {
      if (name.endsWith(".json") || name.endsWith(".har")) throw err;
    }
  }

  if (name.endsWith(".json") || name.endsWith(".har")) {
    throw new Error(`Unsupported export format`);
  }
  return [streamBodyFromRawText({ raw: text, url: urlFromFilename(filename) })];
}
