import {
  createPluginClient,
  SyntaxPluginError,
  SYNTAX_PROTOCOL_VERSION,
  toSafeDiagnostic
} from "../src/index.js";
import type {
  HealthSummary,
  PanelResult,
  PluginTransport,
  SafeDiagnostic,
  StorageGetResult
} from "../src/index.js";

declare const transport: PluginTransport;
const client = createPluginClient(transport);

const panel: Promise<PanelResult> = client.presentPanel({
  title: "Typed panel",
  body: "The declaration file matches the runtime SDK."
});
const health: Promise<HealthSummary> = client.getHealthSummary();
const storage: Promise<StorageGetResult> = client.getStorage("preferences");
const write: Promise<{ stored: true }> = client.putStorage("preferences", { mode: "dark" });
const diagnostic: SafeDiagnostic = toSafeDiagnostic(
  new SyntaxPluginError("PERMISSION_DENIED", "untrusted host text")
);
const protocol: "syntax.plugin/1" = SYNTAX_PROTOCOL_VERSION;
const unsubscribe: () => void = client.onLifecycle(event => {
  const eventName: string = event.event;
  void eventName;
});

client.dispose();
void [panel, health, storage, write, diagnostic, protocol, unsubscribe];


import type { PluginResponse } from "../src/index.js";

const validSuccessResponse: PluginResponse = {
  protocol: "syntax.plugin/1",
  type: "response",
  id: "type-check-success",
  ok: true,
  result: { stored: true }
};
const validFailureResponse: PluginResponse = {
  protocol: "syntax.plugin/1",
  type: "response",
  id: "type-check-failure",
  ok: false,
  error: { code: "PERMISSION_DENIED", message: "Denied." }
};

const invalidSuccessResponse: PluginResponse = {
  protocol: "syntax.plugin/1",
  type: "response",
  id: "type-check-invalid-success",
  ok: true,
  // @ts-expect-error A success response must carry result, not error.
  error: { code: "INTERNAL_ERROR", message: "Invalid." }
};

const invalidFailureResponse: PluginResponse = {
  protocol: "syntax.plugin/1",
  type: "response",
  id: "type-check-invalid-failure",
  ok: false,
  // @ts-expect-error A failure response must carry error, not result.
  result: { stored: true }
};

void [validSuccessResponse, validFailureResponse, invalidSuccessResponse, invalidFailureResponse];
