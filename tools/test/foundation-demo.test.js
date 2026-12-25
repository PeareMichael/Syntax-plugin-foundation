import test from "node:test";
import assert from "node:assert/strict";
import { createPluginClient, SYNTAX_PROTOCOL_VERSION } from "../../packages/sdk/src/index.js";
import { runFoundationDemo } from "../../templates/foundation-demo/plugin/main.js";

function fakeHost(granted = ["ui.panel.present", "storage.private", "health.summary.read"], options = {}) {
  const listeners = new Set();
  const storage = new Map();
  const sent = [];
  const panels = [];
  const client = createPluginClient({
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    send(message) {
      sent.push(message);
      queueMicrotask(() => {
        let result;
        if (message.method === "health.summary.read") {
          result = {
            schemaVersion: 1,
            checkedAt: "2026-12-25T03:00:00Z",
            overallStatus: "ok",
            subsystems: [{ id: "browser", status: "ok" }]
          };
        } else if (message.method === "storage.get") {
          const found = storage.has(message.params.key);
          result = found
            ? { found: true, value: storage.get(message.params.key) }
            : { found: false };
        } else if (message.method === "storage.put") {
          storage.set(message.params.key, message.params.value);
          result = { stored: true };
        } else if (message.method === "storage.delete") {
          if (options.failCleanup) result = { deleted: false };
          else result = { deleted: storage.delete(message.params.key) };
        } else if (message.method === "ui.panel.present") {
          panels.push(message.params);
          result = { panelId: "panel-demo-1", presentation: "accepted" };
        } else {
          result = undefined;
        }
        const response = result
          ? { protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: message.id, ok: true, result }
          : { protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: message.id, ok: false, error: { code: "UNKNOWN_METHOD", message: "Unsupported test method" } };
        for (const listener of [...listeners]) listener(response);
      });
    }
  });

  const emit = message => {
    for (const listener of [...listeners]) listener(message);
  };
  emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0",
      pluginVersion: "0.1.0",
      grantedCapabilities: granted.map(id => ({ id, version: 1 })),
      sessionContext: "foundation-demo-test-session"
    }
  });
  return { client, storage, sent, panels, emit };
}

test("generic foundation demo completes health, private storage and panel flow through fake transport", async () => {
  const host = fakeHost();
  const events = [];
  host.client.onLifecycle(event => events.push(event.event));
  const result = await runFoundationDemo(host.client);
  assert.deepEqual(result, {
    health: "passed",
    healthStatus: "ok",
    storage: "passed",
    cleanup: "passed",
    panel: "accepted"
  });
  assert.equal(host.storage.size, 0);
  assert.equal(host.panels.length, 1);
  assert.match(host.panels[0].body, /Private storage round trip: passed/);
  assert.equal(host.panels[0].severity, "success");
  assert.deepEqual(host.sent.map(message => message.method), [
    "health.summary.read", "storage.get", "storage.put", "storage.get", "storage.delete", "ui.panel.present"
  ]);
  host.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.stop",
    params: { reason: "user_disabled" }
  });
  assert.deepEqual(events, ["lifecycle.stop"]);
  assert.equal(host.client.isActive, false);
});

test("generic foundation demo reports denied capabilities without exposing host error text", async () => {
  const host = fakeHost(["ui.panel.present"]);
  const result = await runFoundationDemo(host.client);
  assert.equal(result.health, "denied");
  assert.equal(result.storage, "denied");
  assert.equal(result.cleanup, "not_needed");
  assert.equal(result.panel, "accepted");
  assert.equal(host.storage.size, 0);
  assert.equal(host.panels[0].severity, "warning");
  assert.doesNotMatch(host.panels[0].body, /Unsupported test method/);
});

test("generic foundation demo reports failed cleanup instead of claiming success", async () => {
  const host = fakeHost(undefined, { failCleanup: true });
  const result = await runFoundationDemo(host.client);
  assert.equal(result.storage, "passed");
  assert.equal(result.cleanup, "failed");
  assert.equal(result.panel, "accepted");
  assert.equal(host.storage.size, 1);
  assert.equal(host.panels[0].severity, "warning");
});
