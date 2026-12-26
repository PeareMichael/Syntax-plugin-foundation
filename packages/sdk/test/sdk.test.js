import test from "node:test";
import assert from "node:assert/strict";
import { createPluginClient, SyntaxPluginError, SYNTAX_PROTOCOL_VERSION, toSafeDiagnostic } from "../src/index.js";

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
  let tooDeep = true;
  for (let index = 0; index < 17; index += 1) tooDeep = { nested: tooDeep };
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

test("a host-delivered REQUEST_TIMEOUT rejects only its correlated request with bounded diagnostics", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentPanel({ title: "Deadline", body: "Host response" });
  const requestId = h.sent[0].id;
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: requestId, ok: false,
    error: { code: "REQUEST_TIMEOUT", message: "host-specific timeout detail" }
  });
  await assert.rejects(pending, error => {
    assert.equal(error.code, "REQUEST_TIMEOUT");
    const diagnostic = toSafeDiagnostic(error);
    assert.deepEqual(diagnostic, {
      code: "REQUEST_TIMEOUT",
      message: "The host did not respond before the request deadline."
    });
    assert.equal(JSON.stringify(diagnostic).includes("host-specific"), false);
    return true;
  });
  assert.equal(h.client.outstandingRequestCount, 0);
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


test("storage get, put and delete success responses are method-correlated", async () => {
  const h = harness();
  h.start();
  const get = h.client.getStorage("theme");
  assert.equal(h.sent[0].method, "storage.get");
  h.respond(h.sent[0].id, { found: true, value: { mode: "dark" } });
  assert.deepEqual(await get, { found: true, value: { mode: "dark" } });

  const put = h.client.putStorage("theme", { mode: "light" });
  assert.equal(h.sent[1].method, "storage.put");
  h.respond(h.sent[1].id, { stored: true });
  assert.deepEqual(await put, { stored: true });

  const remove = h.client.deleteStorage("theme");
  assert.equal(h.sent[2].method, "storage.delete");
  h.respond(h.sent[2].id, { deleted: true });
  assert.deepEqual(await remove, { deleted: true });
});

test("health summary validates exact shape, timestamp, states and unique subsystem IDs", async () => {
  const h = harness();
  h.start();
  const pending = h.client.getHealthSummary();
  const result = {
    schemaVersion: 1,
    checkedAt: "2026-12-25T03:00:00Z",
    overallStatus: "ok",
    subsystems: [
      { id: "browser", status: "ok" },
      { id: "plugin_runtime", status: "unknown" }
    ]
  };
  h.respond(h.sent[0].id, result);
  assert.deepEqual(await pending, result);
});

test("health summary rejects duplicate IDs, invalid UTC timestamps and extra fields", async () => {
  for (const mutate of [
    value => { value.subsystems.push({ id: "browser", status: "degraded" }); },
    value => { value.checkedAt = "2026-12-25T03:00:00+01:00"; },
    value => { value.checkedAt = "2026-02-30T03:00:00Z"; },
    value => { value.privateData = "must-not-pass"; }
  ]) {
    const h = harness();
    h.start();
    const pending = h.client.getHealthSummary();
    const result = {
      schemaVersion: 1,
      checkedAt: "2026-12-25T03:00:00Z",
      overallStatus: "ok",
      subsystems: [{ id: "browser", status: "ok" }]
    };
    mutate(result);
    h.respond(h.sent[0].id, result);
    await assert.rejects(pending, error => error.code === "INVALID_MESSAGE");
  }
});

test("malformed and unknown lifecycle events are rejected without activating the client", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: { hostApiVersion: "1.1.0", pluginVersion: "1.0.0", grantedCapabilities: [], sessionContext: "short" }
  });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.unknown",
    params: {}
  });
  assert.equal(h.client.isActive, false);
  assert.deepEqual(violations, [
    "malformed-or-unknown-lifecycle-event",
    "malformed-or-unknown-lifecycle-event"
  ]);
});

test("permission grant change updates the local capability view", async () => {
  const h = harness();
  h.start([]);
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.permission_changed",
    params: { capabilityId: "ui.panel.present", version: 1, granted: true }
  });
  const pending = h.client.presentPanel({ title: "Granted", body: "Now allowed" });
  h.respond(h.sent[0].id, { panelId: "p-granted", presentation: "accepted" });
  assert.equal((await pending).presentation, "accepted");
});

test("malformed response envelopes reject matching requests", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start();
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[0].id,
    ok: true, result: { panelId: "panel-1", presentation: "accepted" }, extra: true
  });
  await assert.rejects(pending, error => error.code === "INVALID_MESSAGE");
  assert.deepEqual(violations, ["malformed-response"]);
});

test("request ID factory must return unique protocol-safe IDs", async () => {
  const invalid = harness({ requestIdFactory: () => "bad id" });
  invalid.start();
  await assert.rejects(invalid.client.presentPanel({ title: "A", body: "B" }), error => error.code === "INVALID_MESSAGE");
  assert.equal(invalid.sent.length, 0);

  let same = "same-id";
  const duplicate = harness({ requestIdFactory: () => same });
  duplicate.start();
  const first = duplicate.client.presentPanel({ title: "A", body: "B" });
  await assert.rejects(duplicate.client.presentPanel({ title: "C", body: "D" }), error => error.code === "INVALID_MESSAGE");
  duplicate.respond(duplicate.sent[0].id, { panelId: "p", presentation: "accepted" });
  await first;
});


test("storage values are limited by serialized UTF-8 bytes", async () => {
  const h = harness();
  h.start();
  await assert.rejects(
    h.client.putStorage("large", "x".repeat(16 * 1024)),
    error => error.code === "INVALID_PARAMS"
  );
  assert.equal(h.sent.length, 0);
});

test("storage get rejects oversized or non-JSON host values", async () => {
  const h = harness();
  h.start();
  const pending = h.client.getStorage("large");
  h.respond(h.sent[0].id, { found: true, value: "x".repeat(16 * 1024) });
  await assert.rejects(pending, error => error.code === "INVALID_MESSAGE");
});


test("safe diagnostic mapping never returns arbitrary messages, stack traces or payloads", () => {
  const secret = "Bearer seeded-secret-DO-NOT-LEAK";
  const error = new SyntaxPluginError("PERMISSION_DENIED", secret);
  error.stack = "stack trace " + secret;
  const diagnostic = toSafeDiagnostic(error);
  assert.deepEqual(diagnostic, {
    code: "PERMISSION_DENIED",
    message: "The required capability is not granted."
  });
  assert.equal(JSON.stringify(diagnostic).includes(secret), false);

  const generic = toSafeDiagnostic(new Error(secret));
  assert.deepEqual(generic, {
    code: "INTERNAL_ERROR",
    message: "An internal plugin or host error occurred."
  });
  assert.equal(JSON.stringify(generic).includes(secret), false);

  const forged = toSafeDiagnostic({ code: "PERMISSION_DENIED", message: secret });
  assert.equal(forged.code, "INTERNAL_ERROR");
  assert.equal(JSON.stringify(forged).includes(secret), false);
});

test("safe diagnostics map every known protocol code to a fixed non-empty message", () => {
  const codes = [
    "INVALID_MESSAGE", "UNSUPPORTED_PROTOCOL", "UNKNOWN_METHOD", "INVALID_PARAMS",
    "PERMISSION_DENIED", "PLUGIN_DISABLED", "SESSION_CLOSED", "REQUEST_TIMEOUT",
    "RESOURCE_LIMIT", "STORAGE_QUOTA_EXCEEDED", "SCHEMA_MISMATCH",
    "HOST_UNAVAILABLE", "INTERNAL_ERROR"
  ];
  for (const code of codes) {
    const result = toSafeDiagnostic(new SyntaxPluginError(code, "untrusted source text"));
    assert.equal(result.code, code);
    assert.ok(result.message.length > 0);
    assert.equal(result.message.includes("untrusted source text"), false);
  }
});

test("host-state and update lifecycle events are delivered in order and can be unsubscribed", () => {
  const h = harness();
  h.start();
  const seen = [];
  const unsubscribe = h.client.onLifecycle(event => seen.push(event.event));
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.host_state_changed",
    params: { state: "degraded" }
  });
  unsubscribe();
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.update_pending",
    params: { targetVersion: "1.2.3" }
  });
  assert.deepEqual(seen, ["lifecycle.host_state_changed"]);
  assert.equal(h.client.isActive, true);
});

test("a stopped client cannot be restarted with another lifecycle.start event", () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.stop",
    params: { reason: "host_shutdown" }
  });
  h.start();
  assert.equal(h.client.isActive, false);
  assert.deepEqual(violations, ["unexpected-lifecycle-start"]);
});


test("synchronous transport send failures reject once and release the pending slot", async () => {
  const sent = [];
  const listeners = new Set();
  const transport = {
    send(message) { sent.push(message); throw new Error("private transport detail"); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  };
  const client = createPluginClient(transport);
  for (const listener of [...listeners]) listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  await assert.rejects(client.presentPanel({ title: "A", body: "B" }),
    error => error.code === "HOST_UNAVAILABLE" && !error.message.includes("private transport detail"));
  assert.equal(client.outstandingRequestCount, 0);
  client.dispose();
});

test("asynchronous transport send rejection releases pending capacity", async () => {
  const listeners = new Set();
  const transport = {
    send() { return Promise.reject(new Error("private transport detail")); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  };
  const client = createPluginClient(transport);
  for (const listener of [...listeners]) listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  await assert.rejects(client.presentPanel({ title: "A", body: "B" }), error => error.code === "HOST_UNAVAILABLE");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(client.outstandingRequestCount, 0);
  client.dispose();
});

test("unknown and late responses are reported without resolving another request", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  h.emit({ protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: "unknown-id", ok: true,
    result: { panelId: "unrelated", presentation: "accepted" } });
  const pending = h.client.presentPanel({ title: "A", body: "B" });
  h.emit({ protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: "old-request", ok: true,
    result: { panelId: "late", presentation: "accepted" } });
  assert.equal(h.client.outstandingRequestCount, 1);
  h.respond(h.sent[0].id, { panelId: "current", presentation: "accepted" });
  assert.equal((await pending).panelId, "current");
  assert.deepEqual(violations, ["unknown-or-late-response", "unknown-or-late-response"]);
});

test("a throwing lifecycle listener does not prevent later listeners from receiving events", () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  const seen = [];
  h.client.onLifecycle(() => { throw new Error("listener private detail"); });
  h.client.onLifecycle(event => seen.push(event.event));
  h.emit({ protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.host_state_changed",
    params: { state: "degraded" } });
  assert.deepEqual(seen, ["lifecycle.host_state_changed"]);
  assert.deepEqual(violations, ["lifecycle-listener-error"]);
});

test("subscription setup failure is surfaced as a fixed TypeError without transport details", () => {
  const privateDetail = "private subscription detail " + "secret".repeat(200);
  const transport = {
    send() {},
    subscribe() { throw new Error(privateDetail); }
  };
  assert.throws(() => createPluginClient(transport), error =>
    error instanceof TypeError &&
    error.message === "transport subscription failed." &&
    !error.message.includes("private") &&
    !error.message.includes("secret"));
});

test("lifecycle events received after stop cannot reactivate or mutate the ended session", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  h.emit({ protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.stop",
    params: { reason: "host_shutdown" } });
  h.emit({ protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.permission_changed",
    params: { capabilityId: "ui.panel.present", version: 1, granted: true } });
  h.start();
  assert.equal(h.client.isActive, false);
  await assert.rejects(h.client.presentPanel({ title: "A", body: "B" }), error => error.code === "SESSION_CLOSED");
  assert.deepEqual(violations, ["lifecycle-event-outside-active-session", "unexpected-lifecycle-start"]);
});

test("request ID factory exceptions reject the request without escaping synchronously", async () => {
  const h = harness({ requestIdFactory() { throw new Error("private ID generator detail"); } });
  h.start();
  const pending = h.client.presentPanel({ title: "A", body: "B" });
  await assert.rejects(pending, error =>
    error.code === "INVALID_MESSAGE" && !error.message.includes("private ID generator detail"));
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.equal(h.sent.length, 0);
  h.client.dispose();
});

test("transport subscription must return an unsubscribe function", () => {
  const listeners = new Set();
  const transport = {
    send() {},
    subscribe(listener) { listeners.add(listener); return undefined; }
  };
  assert.throws(() => createPluginClient(transport), error =>
    error instanceof TypeError && error.message === "transport subscription failed.");
});



test("dispose contains transport unsubscribe failures and still clears lifecycle listeners", () => {
  const violations = [];
  const seen = [];
  const listeners = new Set();
  const transport = {
    send() {},
    subscribe(listener) {
      listeners.add(listener);
      return () => { throw new Error("private cleanup detail"); };
    }
  };
  const client = createPluginClient(transport, {
    onProtocolViolation: reason => violations.push(reason)
  });
  const receive = [...listeners][0];
  receive({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  client.onLifecycle(event => seen.push(event.event));
  assert.doesNotThrow(() => client.dispose());
  client.dispose();
  receive({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.host_state_changed",
    params: { state: "degraded" }
  });
  assert.deepEqual(seen, []);
  assert.deepEqual(violations, ["transport-unsubscribe-error", "lifecycle-event-outside-active-session"]);
  assert.equal(client.isActive, false);
});


test("panel API rejects missing and null input asynchronously without transport activity", async () => {
  const h = harness();
  h.start();
  const missing = h.client.presentPanel();
  const explicitNull = h.client.presentPanel(null);
  await assert.rejects(missing, error => error.code === "INVALID_PARAMS");
  await assert.rejects(explicitNull, error => error.code === "INVALID_PARAMS");
  assert.equal(h.sent.length, 0);
  assert.equal(h.client.outstandingRequestCount, 0);
  h.client.dispose();
});


test("request IDs are never reused after a request settles within the same session", async () => {
  const h = harness({ requestIdFactory: () => "same-session-id" });
  h.start();

  const first = h.client.presentPanel({ title: "First", body: "First request" });
  assert.equal(h.sent.length, 1);
  h.respond(h.sent[0].id, { panelId: "panel-1", presentation: "accepted" });
  await first;

  await assert.rejects(
    h.client.presentPanel({ title: "Second", body: "Must not reuse the ID" }),
    error => error.code === "INVALID_MESSAGE"
  );
  assert.equal(h.sent.length, 1);
  assert.equal(h.client.outstandingRequestCount, 0);
  h.client.dispose();
});
