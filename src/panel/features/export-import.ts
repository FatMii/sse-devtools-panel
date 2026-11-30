import {
  buildStreamHarText,
  importBodiesFromText,
  streamBodyFromRawText,
  type RawStreamKindChoice,
} from "../../shared/har";
import { t } from "../../shared/i18n";
import { saveStreamArchive } from "../../shared/stream-archive-db";
import {
  buildSseFixture,
  buildStreamExportCsv,
  buildStreamExportPayload,
  createRequestId,
  streamRecordFromExport,
} from "../../shared/stream-snapshot";
import type { SseEvent, StreamRecord } from "../../shared/types";
import { buildExportFilename, shortPath } from "../core/format";
import { state } from "../core/state";
import { closeAppDialog, downloadTextFile, openAppDialog, showToast } from "../core/ui-chrome";

export type ExportImportHooks = {
  getBrowsableEvents: (record: StreamRecord) => SseEvent[];
  renderList: () => void;
  renderDetail: (appendFriendly?: boolean) => void;
};

/** Export selected stream for sharing / repro. */
export function exportSelectedStreamJson(): void {
  const record = state.selectedId ? state.streams.get(state.selectedId) : undefined;
  if (!record) {
    window.alert(t("needSelectedStream"));
    return;
  }
  const payload = buildStreamExportPayload(record);
  downloadTextFile(
    buildExportFilename(record, "json"),
    `${JSON.stringify(payload, null, 2)}\n`,
    "application/json;charset=utf-8",
  );
  showToast(t("toastExportedJson"));
}

/** CSV export; respects current Events search filter. */
export function exportSelectedStreamCsv(hooks: ExportImportHooks): void {
  const record = state.selectedId ? state.streams.get(state.selectedId) : undefined;
  if (!record) {
    window.alert(t("needSelectedStream"));
    return;
  }
  const visible = hooks.getBrowsableEvents(record);
  if (visible.length === 0) {
    window.alert(t("exportCsvEmpty"));
    return;
  }
  downloadTextFile(
    buildExportFilename(record, "csv"),
    buildStreamExportCsv(record, visible),
    "text/csv;charset=utf-8",
  );
  showToast(t("toastExportedCsv", String(visible.length)));
}

/** HAR 1.2 export. Response body is the raw stream; `_eventstream` keeps an exact re-import. */
export function exportSelectedStreamHar(): void {
  const record = state.selectedId ? state.streams.get(state.selectedId) : undefined;
  if (!record) {
    window.alert(t("needSelectedStream"));
    return;
  }
  downloadTextFile(
    buildExportFilename(record, "har"),
    buildStreamHarText(record),
    "application/har+json;charset=utf-8",
  );
  showToast(t("toastExportedHar"));
}

/** Rebuild text/event-stream fixture from parsed events. */
export function exportSelectedStreamFixture(): void {
  const record = state.selectedId ? state.streams.get(state.selectedId) : undefined;
  if (!record) {
    window.alert(t("needSelectedStream"));
    return;
  }
  if (record.events.length === 0) {
    window.alert(t("exportFixtureEmpty"));
    return;
  }
  downloadTextFile(
    buildExportFilename(record, "sse"),
    buildSseFixture(record.events),
    "text/event-stream;charset=utf-8",
  );
  showToast(t("toastExportedFixture"));
}

export function addStaticStream(record: StreamRecord, hooks: ExportImportHooks): void {
  state.streams.set(record.requestId, record);
  state.parsers.delete(record.requestId);
  state.selectedId = record.requestId;
  state.selectedEventIndex = null;
  hooks.renderList();
  hooks.renderDetail();
}

export async function importStreamFromFile(file: File, hooks: ExportImportHooks): Promise<void> {
  const text = await file.text();
  const bodies = importBodiesFromText(text, file.name);
  for (const body of bodies) {
    addStaticStream(
      streamRecordFromExport(body, {
        requestId: createRequestId("imp"),
        origin: "imported",
      }),
      hooks,
    );
  }
  showToast(
    bodies.length === 1 ? t("toastImported") : t("toastImportedCount", String(bodies.length)),
  );
}

const PASTE_KINDS = [
  ["auto", "pasteRawKindAuto"],
  ["sse", "pasteRawKindSse"],
  ["ndjson", "pasteRawKindNdjson"],
  ["connect-json", "pasteRawKindConnect"],
] as const;

/** Rebuild a stream from pasted SSE / NDJSON / Connect+JSON text. */
export function showPasteRawDialog(hooks: ExportImportHooks): void {
  const body = document.createElement("div");
  body.className = "paste-raw-form";

  const hint = document.createElement("p");
  hint.className = "paste-raw-hint";
  hint.textContent = t("pasteRawHint");

  const urlLabel = document.createElement("label");
  urlLabel.append(document.createTextNode(t("pasteRawUrl")));
  const urlInput = document.createElement("input");
  urlInput.type = "url";
  urlInput.placeholder = "https://example.com/stream";
  urlLabel.append(urlInput);

  const kindLabel = document.createElement("label");
  kindLabel.append(document.createTextNode(t("pasteRawKind")));
  const kindSelect = document.createElement("select");
  for (const [value, key] of PASTE_KINDS) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = t(key);
    kindSelect.append(option);
  }
  kindLabel.append(kindSelect);

  const textLabel = document.createElement("label");
  textLabel.append(document.createTextNode(t("pasteRaw")));
  const textarea = document.createElement("textarea");
  textarea.spellcheck = false;
  textLabel.append(textarea);

  const actions = document.createElement("div");
  actions.className = "paste-raw-actions";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = t("pasteRawCancel");
  cancel.addEventListener("click", () => closeAppDialog());
  const submit = document.createElement("button");
  submit.type = "button";
  submit.className = "is-primary";
  submit.textContent = t("pasteRawSubmit");
  submit.addEventListener("click", () => {
    if (!textarea.value.trim()) {
      window.alert(t("pasteRawEmpty"));
      return;
    }
    try {
      const imported = streamBodyFromRawText({
        raw: textarea.value,
        url: urlInput.value,
        kind: kindSelect.value as RawStreamKindChoice,
      });
      addStaticStream(
        streamRecordFromExport(imported, {
          requestId: createRequestId("imp"),
          origin: "imported",
        }),
        hooks,
      );
      closeAppDialog();
      showToast(t("toastImported"));
    } catch (err) {
      window.alert(t("importFailed", err instanceof Error ? err.message : String(err)));
    }
  });
  actions.append(cancel, submit);
  body.append(hint, urlLabel, kindLabel, textLabel, actions);
  openAppDialog(t("pasteRawDialogTitle"), body);
  textarea.focus();
}

export async function saveSelectedStreamArchive(): Promise<void> {
  const record = state.selectedId ? state.streams.get(state.selectedId) : undefined;
  if (!record) {
    window.alert(t("needSelectedStream"));
    return;
  }
  const defaultName = `${shortPath(record.url)} @ ${new Date(record.startedAt).toLocaleString()}`;
  const name = window.prompt(t("archiveNamePrompt"), defaultName);
  if (name == null) return;
  if (!name.trim()) {
    window.alert(t("archiveNameRequired"));
    return;
  }
  await saveStreamArchive(name, record);
  showToast(t("toastArchiveSaved"));
}
