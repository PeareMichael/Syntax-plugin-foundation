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
