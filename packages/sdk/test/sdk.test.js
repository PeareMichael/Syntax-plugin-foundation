import test from "node:test";
import assert from "node:assert/strict";
import { createPluginClient, SyntaxPluginError, SYNTAX_PROTOCOL_VERSION } from "../src/index.js";

function harness(options = {}) {
  const sent = [];
  const listeners = new Set();
  const transport = {
    send(message) { sent.push(message); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  };
  const client = createPluginClient(transport, options);
  return {
    client, sent,
    emit(message) { for (const listener of [...listeners]) listener(message); },
    start(capabilities = ["ui.panel.present", "storage.private", "health.summary.read", "diagnostics.report.present"]) {
      this.emit({
        protocol: SYNTAX_PROTOCOL_VERSION,
        type: "event",
        event: "lifecycle.start",
        params: {
          hostApiVersion: "1.1.0",
          pluginVersion: "1.0.0",
          grantedCapabilities: capabilities.map(id => ({ id, version: 1 })),
          sessionContext: "test-session-context-0001"
        }
      });
    },
    respond(id, result, method = "ui.panel.present") {
      const payload = { protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id, ok: true, result };
      this.emit(payload);
    }
  };
}

test("client waits for lifecycle.start before making requests", async () => {
  const h = harness();
  await assert.rejects(h.client.presentPanel({ title: "Hello", body: "World" }),
    error => error instanceof SyntaxPluginError && error.code === "SESSION_CLOSED");
  assert.equal(h.sent.length, 0);
});

test("panel request uses the exact v1 envelope and resolves a matching response", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentPanel({ title: "Welcome", body: "Ready", severity: "success" });
  assert.deepEqual(h.sent[0], {
    protocol: "syntax.plugin/1", type: "request", id: "r-000001",
    method: "ui.panel.present",
    params: { title: "Welcome", body: "Ready", severity: "success", actions: [] }
  });
  h.respond(h.sent[0].id, { panelId: "panel-1", presentation: "accepted" });
  assert.deepEqual(await pending, { panelId: "panel-1", presentation: "accepted" });
});

test("a requested capability is not assumed granted", async () => {
  const h = harness();
  h.start([]);
  await assert.rejects(h.client.presentPanel({ title: "No", body: "Grant missing" }),
    error => error.code === "PERMISSION_DENIED");
  assert.equal(h.sent.length, 0);
});

test("storage methods validate keys and JSON values before transport", async () => {
  const h = harness();
  h.start();
  await assert.rejects(h.client.getStorage("../escape"), error => error.code === "INVALID_PARAMS");
  const tooDeep = { a: { b: { c: { d: { e: { f: { g: { h: { i: { j: { k: { l: { m: { n: { o: { p: { q: true } } } } } } } } } } } } } } };
  await assert.rejects(h.client.putStorage("valid.key", tooDeep), error => error.code === "INVALID_PARAMS");
  assert.equal(h.sent.length, 0);
});

test("permission revocation blocks later requests and rejects pending requests", async () => {
  const h = harness();
  h.start();
  const pending = h.client.getStorage("pref");
  const requestId = h.sent[0].id;
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.permission_changed",
    params: { capabilityId: "storage.private", version: 1, granted: false }
  });
  await assert.rejects(pending, error => error.code === "PERMISSION_DENIED");
  await assert.rejects(h.client.getStorage("pref"), error => error.code === "PERMISSION_DENIED");
  assert.equal(h.client.outstandingRequestCount, 0);
  h.respond(requestId, { found: false }, "storage.get");
});

test("method/result mismatch is rejected and reported", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start();
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.respond(h.sent[0].id, { stored: true });
  await assert.rejects(pending, error => error.code === "INVALID_MESSAGE");
  assert.deepEqual(violations, ["method-result-mismatch"]);
});

test("host error codes are preserved and unknown codes become INTERNAL_ERROR", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[0].id, ok: false,
    error: { code: "PERMISSION_DENIED", message: "Denied" }
  });
  await assert.rejects(pending, error => error.code === "PERMISSION_DENIED");

  const second = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[1].id, ok: false,
    error: { code: "NOT_A_REAL_CODE", message: "Unknown" }
  });
  await assert.rejects(second, error => error.code === "INTERNAL_ERROR");
});

test("lifecycle.stop closes the session and rejects pending work", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({ protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.stop", params: { reason: "user_disabled" } });
  await assert.rejects(pending, error => error.code === "SESSION_CLOSED");
  assert.equal(h.client.isActive, false);
  await assert.rejects(h.client.presentPanel({ title: "Again", body: "No" }), error => error.code === "SESSION_CLOSED");
});

test("diagnostics request returns only the opaque host report reference", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentDiagnosticsReport("detailed");
  assert.equal(h.sent[0].method, "diagnostics.report.present");
  assert.deepEqual(h.sent[0].params, { detailLevel: "detailed" });
  h.respond(h.sent[0].id, { reportId: "report-opaque-1", presentation: "accepted" });
  assert.deepEqual(await pending, { reportId: "report-opaque-1", presentation: "accepted" });
});

test("outstanding request limit is bounded at 16", async () => {
  const h = harness();
  h.start();
  const pending = Array.from({ length: 16 }, () => h.client.presentPanel({ title: "T", body: "B" }));
  await assert.rejects(h.client.presentPanel({ title: "T", body: "B" }), error => error.code === "RESOURCE_LIMIT");
  for (const message of h.sent) h.respond(message.id, { panelId: "p-" + message.id, presentation: "accepted" });
  await Promise.all(pending);
  assert.equal(h.client.outstandingRequestCount, 0);
});

test("dispose unsubscribes and rejects outstanding requests", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.client.dispose();
  await assert.rejects(pending, error => error.code === "SESSION_CLOSED");
  assert.equal(h.client.isActive, false);
});
