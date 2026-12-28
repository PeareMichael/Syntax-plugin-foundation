import {
  createPluginClient,
  SyntaxPluginError,
  SYNTAX_PROTOCOL_VERSION,
  toSafeDiagnostic
} from "../src/index.js";
import type {
  HealthSummary,
  PanelResult,
  PluginLifecycleEvent,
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
  switch (event.event) {
    case "lifecycle.start": {
      const hostApiVersion: string = event.params.hostApiVersion;
      const granted: readonly { readonly id: string; readonly version: number }[] =
        event.params.grantedCapabilities;
      void [hostApiVersion, granted];
      // @ts-expect-error Lifecycle snapshots are deeply readonly.
      event.params.grantedCapabilities.push({ id: "ui.panel.present", version: 1 });
      break;
    }
    case "lifecycle.stop": {
      const reason:
        | "user_disabled"
        | "permission_revoked"
        | "host_shutdown"
        | "update"
        | "uninstall"
        | "runtime_failure"
        | "resource_limit" = event.params.reason;
      void reason;
      break;
    }
    case "lifecycle.permission_changed": {
      const granted: boolean = event.params.granted;
      const capability: string = event.params.capabilityId;
      void [granted, capability];
      break;
    }
    case "lifecycle.host_state_changed": {
      const state: "ready" | "degraded" | "offline" | "recovering" = event.params.state;
      void state;
      break;
    }
    case "lifecycle.update_pending": {
      const targetVersion: string = event.params.targetVersion;
      void targetVersion;
      break;
    }
    default: {
      const exhaustive: never = event;
      return exhaustive;
    }
  }
});

// Event variants can be narrowed by their literal discriminator.
declare const lifecycleEvent: PluginLifecycleEvent;
if (lifecycleEvent.event === "lifecycle.host_state_changed") {
  const state: "ready" | "degraded" | "offline" | "recovering" = lifecycleEvent.params.state;
  void state;
}

client.dispose();
void [panel, health, storage, write, diagnostic, protocol, unsubscribe];
