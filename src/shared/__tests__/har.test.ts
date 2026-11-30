import { describe, expect, it } from "vitest";
import {
  buildStreamHar,
  buildStreamHarText,
  importBodiesFromText,
  streamBodyFromRawText,
} from "../har";
import type { StreamRecord } from "../types";

function record(): StreamRecord {
  return {
    requestId: "req-1",
    url: "https://example.com/v1/messages?stream=true",
    method: "POST",
    status: 200,
    statusText: "OK",
    contentType: "text/event-stream",
    requestHeaders: { accept: "text/event-stream" },
    responseHeaders: { "content-type": "text/event-stream" },
    requestPayloadPreview: '{"stream":true}',
    transport: "fetch",
    streamKind: "sse",
    startedAt: 1_700_000_000_000,
    endedAt: 1_700_000_000_400,
    streamStatus: "done",
    lastEventId: "1",
    metrics: { ttftMs: 100, durationMs: 400 },
    raw: "id: 1\ndata: hello\n\ndata: world\n\n",
    events: [
      {
        index: 0,
        id: "1",
        event: "message",
        data: "hello",
        raw: "id: 1\ndata: hello\n\n",
        receivedAt: 1_700_000_000_050,
      },
      {
        index: 1,
        event: "message",
        data: "world",
        raw: "data: world\n\n",
        receivedAt: 1_700_000_000_300,
      },
    ],
  };
}

describe("har", () => {
  it("exports HAR 1.2 with the raw body and an exact round-trip field", () => {
    const har = buildStreamHar(record());
    expect(har.log.version).toBe("1.2");
    expect(har.log.creator.name).toBe("SSE DevTools Panel");
    const entry = har.log.entries[0]!;
    expect(entry.request.method).toBe("POST");
    expect(entry.request.url).toContain("stream=true");
    expect(entry.request.queryString).toEqual([{ name: "stream", value: "true" }]);
    expect(entry.request.postData?.text).toBe('{"stream":true}');
    expect(entry.response.status).toBe(200);
    expect(entry.response.content.mimeType).toBe("text/event-stream");
    expect(entry.response.content.text).toBe(record().raw);
    expect(entry.timings.wait).toBe(100);
    expect(entry._eventstream.events[1]?.receivedAt).toBe(1_700_000_000_300);
  });

  it("imports our own HAR without rebuilding event times", () => {
    const [body] = importBodiesFromText(buildStreamHarText(record()), "stream.har");
    expect(body?.url).toBe(record().url);
    expect(body?.events.map((ev) => ev.data)).toEqual(["hello", "world"]);
    expect(body?.events[1]?.receivedAt).toBe(1_700_000_000_300);
    expect(body?.lastEventId).toBe("1");
    expect(body?.requestPayloadPreview).toBe('{"stream":true}');
  });

  it("imports a foreign SSE HAR from the response body", () => {
    const har = {
      log: {
        version: "1.2",
        creator: { name: "Chrome", version: "1" },
        entries: [
          {
            startedDateTime: "2026-11-30T00:00:00.000Z",
            time: 30,
            request: { method: "GET", url: "https://vendor.example/stream", headers: [] },
            response: {
              status: 200,
              statusText: "OK",
              headers: [{ name: "content-type", value: "text/event-stream" }],
              content: { mimeType: "text/event-stream", text: "data: one\n\ndata: two\n\n" },
            },
          },
          {
            startedDateTime: "2026-11-30T00:00:01.000Z",
            time: 5,
            request: { method: "GET", url: "https://vendor.example/app.js", headers: [] },
            response: {
              status: 200,
              headers: [{ name: "content-type", value: "application/javascript" }],
              content: { mimeType: "application/javascript", text: "console.log(1)\n" },
            },
          },
        ],
      },
    };
    const bodies = importBodiesFromText(JSON.stringify(har), "network.har");
    expect(bodies).toHaveLength(1);
    expect(bodies[0]?.url).toBe("https://vendor.example/stream");
    expect(bodies[0]?.events.map((ev) => ev.data)).toEqual(["one", "two"]);
    expect(bodies[0]?.streamKind).toBe("sse");
  });

  it("decodes base64 NDJSON response bodies", () => {
    const text = '{"a":1}\n{"a":2}\n';
    const har = {
      log: {
        entries: [
          {
            startedDateTime: "2026-11-30T00:00:00.000Z",
            time: 20,
            request: { method: "POST", url: "https://vendor.example/ndjson" },
            response: {
              status: 200,
              content: {
                mimeType: "application/x-ndjson",
                encoding: "base64",
                text: btoa(text),
              },
            },
          },
        ],
      },
    };
    const [body] = importBodiesFromText(JSON.stringify(har), "ndjson.har");
    expect(body?.streamKind).toBe("ndjson");
    expect(body?.events.map((ev) => ev.data)).toEqual(['{"a":1}', '{"a":2}']);
    expect(body?.events[1]!.receivedAt - body!.events[0]!.receivedAt).toBe(20);
  });

  it("rejects a HAR that saved no response bodies", () => {
    const har = {
      log: {
        entries: [
          {
            request: { method: "GET", url: "https://example.com/stream" },
            response: { status: 200, content: { mimeType: "text/event-stream" } },
          },
        ],
      },
    };
    expect(() => importBodiesFromText(JSON.stringify(har), "empty.har")).toThrow(
      /no response body/,
    );
  });

  it("imports a .sse file and our JSON export", () => {
    const sse = importBodiesFromText("data: hi\n\n", "fixture.sse");
    expect(sse[0]?.url).toBe("imported://local/fixture.sse");
    expect(sse[0]?.events[0]?.data).toBe("hi");
    expect(sse[0]?.streamKind).toBe("sse");

    const json = importBodiesFromText(
      JSON.stringify({
        format: "eventstream-stream-v1",
        stream: {
          requestId: "req-9",
          url: "https://example.com/sse",
          method: "GET",
          transport: "fetch",
          streamKind: "sse",
          startedAt: 10,
          streamStatus: "done",
          raw: "data: hi\n\n",
          events: [{ index: 0, event: "message", data: "hi", raw: "data: hi\n\n", receivedAt: 11 }],
        },
      }),
      "stream.json",
    );
    expect(json[0]?.requestId).toBe("req-9");
    expect(json[0]?.events[0]?.receivedAt).toBe(11);
  });

  it("rebuilds pasted text with an explicit kind", () => {
    const body = streamBodyFromRawText({
      raw: '{"mask":"message"}\n',
      url: "https://kimi.example/chat",
      kind: "connect-json",
    });
    expect(body.url).toBe("https://kimi.example/chat");
    expect(body.streamKind).toBe("connect-json");
    expect(body.events[0]?.event).toBe("message");
    expect(() => streamBodyFromRawText({ raw: "   " })).toThrow(/No stream text/);
  });
});
