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
    get subscriberCount() { return listeners.size; },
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

test("transport interface inspection contains hostile accessors and revoked proxies", () => {
  const secret = "Bearer seeded-transport-interface-secret";
  const hostile = new Proxy({}, { get() { throw new Error(secret); } });
  const accessor = {};
  Object.defineProperty(accessor, "send", { get() { throw new Error(secret); } });
  const revocable = Proxy.revocable({}, {});
  revocable.revoke();

  for (const transport of [hostile, accessor, revocable.proxy]) {
    assert.throws(
      () => createPluginClient(transport),
      error => error instanceof TypeError &&
        error.message === "transport must provide send(message) and subscribe(listener)." &&
        !error.message.includes(secret) && !error.stack.includes(secret)
    );
  }
});

test("transport methods retain their receiver when captured for validation", async () => {
  const sent = [];
  let listener;
  const transport = {
    send(message) { assert.equal(this, transport); sent.push(message); },
    subscribe(callback) { assert.equal(this, transport); listener = callback; return () => {}; }
  };
  const client = createPluginClient(transport);
  listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  const pending = client.presentPanel({ title: "Receiver", body: "Preserved" });
  assert.equal(sent.length, 1);
  listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: sent[0].id,
    ok: true, result: { panelId: "receiver-test", presentation: "accepted" }
  });
  assert.deepEqual(await pending, { panelId: "receiver-test", presentation: "accepted" });
  client.dispose();
});

test("client waits for lifecycle.start before making requests", async () => {
  const h = harness();
  await assert.rejects(h.client.presentPanel({ title: "Hello", body: "World" }),
    error => error instanceof SyntaxPluginError && error.code === "SESSION_CLOSED");
  assert.equal(h.sent.length, 0);
});

test("panel input rejects null and undefined without synchronous throws", async () => {
  const h = harness();
  for (const input of [null, undefined]) {
    let pending;
    assert.doesNotThrow(() => {
      pending = h.client.presentPanel(input);
    });
    await assert.rejects(pending, error =>
      error.code === "INVALID_PARAMS" && error.message === "Panel input must be an object."
    );
  }
  assert.equal(h.sent.length, 0);
  assert.equal(h.client.outstandingRequestCount, 0);
});

test("panel input contains throwing accessors and revoked proxies without dispatch", async () => {
  const h = harness();
  h.start();
  const accessorInput = { body: "Body" };
  Object.defineProperty(accessorInput, "title", {
    enumerable: true,
    get() { throw new Error("untrusted panel accessor secret"); }
  });
  const proxyInput = new Proxy({ title: "Title", body: "Body" }, {
    get() { throw new Error("untrusted panel proxy secret"); }
  });
  const revocable = Proxy.revocable({ title: "Title", body: "Body" }, {});
  revocable.revoke();

  for (const input of [accessorInput, proxyInput, revocable.proxy]) {
    let pending;
    assert.doesNotThrow(() => {
      pending = h.client.presentPanel(input);
    });
    await assert.rejects(pending, error =>
      error.code === "INVALID_PARAMS" &&
      error.message === "Panel input is invalid." &&
      !error.message.includes("secret") &&
      !error.stack.includes("secret")
    );
  }
  assert.equal(h.sent.length, 0);
  assert.equal(h.client.outstandingRequestCount, 0);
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



test("revoking one capability leaves unrelated methods and pending requests isolated", async () => {
  const h = harness();
  h.start(["ui.panel.present", "storage.private"]);

  const panel = h.client.presentPanel({ title: "Still granted", body: "Independent capability" });
  const storage = h.client.getStorage("profile");
  assert.equal(h.sent.length, 2);
  const panelId = h.sent[0].id;

  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.permission_changed",
    params: { capabilityId: "storage.private", version: 1, granted: false }
  });

  await assert.rejects(storage, error => error.code === "PERMISSION_DENIED");
  assert.equal(h.client.outstandingRequestCount, 1);
  assert.equal(h.sent.length, 2);
  await assert.rejects(h.client.getStorage("profile"), error => error.code === "PERMISSION_DENIED");

  h.respond(panelId, { panelId: "still-granted", presentation: "accepted" });
  assert.deepEqual(await panel, { panelId: "still-granted", presentation: "accepted" });
  assert.equal(h.client.outstandingRequestCount, 0);

  const secondPanel = h.client.presentPanel({ title: "Still granted", body: "Can dispatch again" });
  assert.equal(h.sent.length, 3);
  h.respond(h.sent[2].id, { panelId: "second-panel", presentation: "accepted" });
  assert.deepEqual(await secondPanel, { panelId: "second-panel", presentation: "accepted" });
  h.client.dispose();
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

test("host error codes are preserved but untrusted host messages are redacted", async () => {
  const h = harness();
  h.start();
  const secret = "Bearer seeded-host-error-secret";
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[0].id, ok: false,
    error: { code: "PERMISSION_DENIED", message: secret }
  });
  await assert.rejects(pending, error =>
    error.code === "PERMISSION_DENIED" &&
    error.message === "The required capability is not granted." &&
    !error.message.includes(secret) &&
    !error.stack.includes(secret)
  );

  const second = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[1].id, ok: false,
    error: { code: "NOT_A_REAL_CODE", message: "Unknown" }
  });
  await assert.rejects(second, error =>
    error.code === "INTERNAL_ERROR" &&
    error.message === "An internal plugin or host error occurred."
  );
});

test("host-delivered request timeout rejects safely and ignores late responses", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  const secret = "host-timeout-secret";
  const pending = h.client.presentPanel({ title: "Deadline", body: "Bounded" });
  const requestId = h.sent[0].id;
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "response",
    id: requestId,
    ok: false,
    error: { code: "REQUEST_TIMEOUT", message: secret }
  });
  await assert.rejects(pending, error =>
    error.code === "REQUEST_TIMEOUT" &&
    error.message === "The host did not respond before the request deadline." &&
    !error.message.includes(secret) &&
    !error.stack.includes(secret)
  );
  assert.equal(h.client.outstandingRequestCount, 0);

  h.respond(requestId, { panelId: "late-after-timeout", presentation: "accepted" });
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.deepEqual(violations, ["unknown-or-late-response"]);
});

test("host error messages exceeding the v1 bound are rejected", async () => {
  const h = harness();
  h.start();
  const pending = h.client.presentPanel({ title: "Hello", body: "World" });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[0].id, ok: false,
    error: { code: "PERMISSION_DENIED", message: "x".repeat(241) }
  });
  await assert.rejects(pending, error => error.code === "INVALID_MESSAGE");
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

test("lifecycle subscriptions after stop or disposal are no-ops", () => {
  const stopped = harness();
  stopped.start();
  stopped.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.stop",
    params: { reason: "host_shutdown" }
  });
  let stoppedCalls = 0;
  const unsubscribeStopped = stopped.client.onLifecycle(() => { stoppedCalls += 1; });
  assert.equal(unsubscribeStopped(), false);
  assert.equal(stoppedCalls, 0);

  const disposed = harness();
  disposed.client.dispose();
  let disposedCalls = 0;
  const unsubscribeDisposed = disposed.client.onLifecycle(() => { disposedCalls += 1; });
  assert.equal(unsubscribeDisposed(), false);
  assert.equal(disposedCalls, 0);
});


test("late transport responses after disposal are ignored without reviving pending work", async () => {
  let listener;
  let requestMessage;
  const violations = [];
  const client = createPluginClient({
    send(message) { requestMessage = message; },
    subscribe(callback) { listener = callback; return () => {}; }
  }, { onProtocolViolation: reason => violations.push(reason) });

  listener({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0",
      pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  const pending = client.presentPanel({ title: "Dispose", body: "Late response" });
  assert.equal(client.outstandingRequestCount, 1);
  client.dispose();
  await assert.rejects(pending, error => error.code === "SESSION_CLOSED");

  assert.doesNotThrow(() => listener({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "response",
    id: requestMessage.id,
    ok: true,
    result: { panelId: "late-panel", presentation: "accepted" }
  }));
  assert.equal(client.isActive, false);
  assert.equal(client.outstandingRequestCount, 0);
  assert.deepEqual(violations, ["unknown-or-late-response"]);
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
    value => { value.checkedAt = "2026-12-25T24:00:00Z"; },
    value => { value.checkedAt = "2026-12-25T03:60:00Z"; },
    value => { value.checkedAt = "2026-12-25T03:00:60Z"; },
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

test("health summary accepts a real leap-day UTC timestamp", async () => {
  const h = harness();
  h.start();
  const pending = h.client.getHealthSummary();
  const result = {
    schemaVersion: 1,
    checkedAt: "2024-02-29T23:59:59.123Z",
    overallStatus: "ok",
    subsystems: [{ id: "browser", status: "ok" }]
  };
  h.respond(h.sent[0].id, result);
  assert.deepEqual(await pending, result);
});

test("synchronous and asynchronous transport send failures are mapped safely and clear pending requests", async () => {
  const sendFailures = [
    () => { throw new Error("secret transport detail"); },
    () => Promise.reject(new Error("secret transport detail"))
  ];
  for (const send of sendFailures) {
    let listener;
    const client = createPluginClient({
      send,
      subscribe(callback) { listener = callback; return () => {}; }
    });
    listener({
      protocol: SYNTAX_PROTOCOL_VERSION,
      type: "event",
      event: "lifecycle.start",
      params: {
        hostApiVersion: "1.1.0",
        pluginVersion: "1.0.0",
        grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
        sessionContext: "test-session-context-0001"
      }
    });
    const pending = client.presentPanel({ title: "Hello", body: "World" });
    await assert.rejects(pending, error =>
      error.code === "HOST_UNAVAILABLE" && !error.message.includes("secret transport detail"));
    assert.equal(client.outstandingRequestCount, 0);
    client.dispose();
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

test("hostile host response objects are contained and pending requests are rejected", async () => {
  const secret = "Bearer malformed-host-object-secret";
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start();
  const pending = h.client.presentPanel({ title: "A", body: "B" });
  const result = new Proxy({ panelId: "panel-1", presentation: "accepted" }, {
    ownKeys() { throw new Error(secret); }
  });
  assert.doesNotThrow(() => h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[0].id,
    ok: true, result
  }));
  await assert.rejects(pending, error => {
    assert.equal(error.code, "INVALID_MESSAGE");
    assert.equal(error.message, "The inbound host message could not be safely inspected.");
    assert.equal(error.stack.includes(secret), false);
    return true;
  });
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.deepEqual(violations, ["invalid-inbound-message"]);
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

test("responses with a mismatched protocol reject the matching pending request", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start();
  const pending = h.client.presentPanel({ title: "Protocol", body: "Mismatch" });
  h.emit({
    protocol: "syntax.plugin/999",
    type: "response",
    id: h.sent[0].id,
    ok: true,
    result: { panelId: "panel-wrong-protocol", presentation: "accepted" }
  });
  await assert.rejects(pending, error =>
    error.code === "INVALID_MESSAGE" &&
    error.message === "The host response protocol is not supported."
  );
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.deepEqual(violations, ["invalid-envelope"]);
});

test("request ID factory exceptions become safe rejected promises", async () => {
  const secret = "Bearer request-id-factory-secret";
  const h = harness({ requestIdFactory: () => { throw new Error(secret); } });
  h.start();
  let pending;
  assert.doesNotThrow(() => {
    pending = h.client.presentPanel({ title: "A", body: "B" });
  });
  await assert.rejects(pending, error => {
    assert.equal(error.code, "INVALID_MESSAGE");
    assert.equal(error.message, "The request ID could not be generated.");
    assert.equal(error.stack.includes(secret), false);
    return true;
  });
  assert.equal(h.sent.length, 0);
  assert.equal(h.client.outstandingRequestCount, 0);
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

test("safe diagnostic conversion contains hostile error proxies", () => {
  const secret = "Bearer seeded-safe-diagnostic-secret";
  const hostile = new Proxy(new SyntaxPluginError("PERMISSION_DENIED", "untrusted"), {
    get(target, property, receiver) {
      if (property === "code") throw new Error(secret);
      return Reflect.get(target, property, receiver);
    }
  });
  const revocable = Proxy.revocable(new SyntaxPluginError("HOST_UNAVAILABLE", "untrusted"), {});
  revocable.revoke();

  for (const error of [hostile, revocable.proxy]) {
    let diagnostic;
    assert.doesNotThrow(() => {
      diagnostic = toSafeDiagnostic(error);
    });
    assert.deepEqual(diagnostic, {
      code: "INTERNAL_ERROR",
      message: "An internal plugin or host error occurred."
    });
    assert.equal(diagnostic.message.includes(secret), false);
  }
});

test("lifecycle listeners receive an immutable isolated event snapshot", () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  let observed;
  h.client.onLifecycle(event => {
    event.params.sessionContext = "listener-mutated-session-context";
    event.params.grantedCapabilities[0].id = "storage.private";
  });
  h.client.onLifecycle(event => { observed = event; });
  h.start(["ui.panel.present"]);

  assert.equal(observed.event, "lifecycle.start");
  assert.equal(observed.params.sessionContext, "test-session-context-0001");
  assert.deepEqual(observed.params.grantedCapabilities, [{ id: "ui.panel.present", version: 1 }]);
  assert.equal(Object.isFrozen(observed), true);
  assert.equal(Object.isFrozen(observed.params), true);
  assert.equal(Object.isFrozen(observed.params.grantedCapabilities), true);
  assert.equal(Object.isFrozen(observed.params.grantedCapabilities[0]), true);
  assert.deepEqual(violations, ["lifecycle-listener-error"]);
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

test("a duplicate lifecycle.start cannot replace an active session's grants", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [], sessionContext: "replacement-session-context"
    }
  });
  const pending = h.client.presentPanel({ title: "Still active", body: "Original grant retained" });
  h.respond(h.sent[0].id, { panelId: "panel-original-session", presentation: "accepted" });
  assert.equal((await pending).panelId, "panel-original-session");
  assert.equal(h.client.isActive, true);
  assert.deepEqual(violations, ["unexpected-lifecycle-start"]);
});

test("revoking one capability rejects only its requests and preserves unrelated grants", async () => {
  const h = harness();
  h.start();
  const storage = h.client.getStorage("private.setting");
  const panel = h.client.presentPanel({ title: "Independent", body: "Unrelated capability remains granted" });
  const storageId = h.sent[0].id;
  const panelId = h.sent[1].id;

  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.permission_changed",
    params: { capabilityId: "storage.private", version: 1, granted: false }
  });
  await assert.rejects(storage, error => error.code === "PERMISSION_DENIED");
  h.respond(panelId, { panelId: "panel-still-permitted", presentation: "accepted" });
  assert.equal((await panel).panelId, "panel-still-permitted");
  await assert.rejects(h.client.getStorage("private.setting"), error => error.code === "PERMISSION_DENIED");
  assert.equal(h.client.outstandingRequestCount, 0);
  h.respond(storageId, { found: false }, "storage.get");
  assert.equal(h.client.isActive, true);
});

test("dispose completes local cleanup when transport unsubscribe throws", async () => {
  let listener;
  const violations = [];
  const transport = {
    send() {},
    subscribe(callback) {
      listener = callback;
      return () => { throw new Error("untrusted transport cleanup detail"); };
    }
  };
  const client = createPluginClient(transport, {
    onProtocolViolation: reason => violations.push(reason)
  });
  const lifecycleEvents = [];
  client.onLifecycle(event => lifecycleEvents.push(event.event));
  assert.doesNotThrow(() => client.dispose());
  assert.equal(client.isActive, false);
  assert.equal(client.outstandingRequestCount, 0);
  assert.deepEqual(violations, ["transport-unsubscribe-error"]);
  listener({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.host_state_changed",
    params: { state: "ready" }
  });
  assert.deepEqual(lifecycleEvents, []);
  assert.deepEqual(violations, [
    "transport-unsubscribe-error",
    "lifecycle-event-outside-active-session"
  ]);
});

test("dispose is idempotent and removes the transport subscription", () => {
  const h = harness();
  assert.equal(h.subscriberCount, 1);
  h.start();
  h.client.dispose();
  h.client.dispose();
  assert.equal(h.subscriberCount, 0);
  assert.equal(h.client.isActive, false);
  assert.equal(h.client.outstandingRequestCount, 0);
});





test("lifecycle listeners registered after disposal are not retained", () => {
  const h = harness();
  h.start();
  h.client.dispose();
  let calls = 0;
  const unsubscribe = h.client.onLifecycle(() => { calls += 1; });
  assert.equal(typeof unsubscribe, "function");
  assert.equal(unsubscribe(), false);
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.host_state_changed",
    params: { state: "ready" }
  });
  assert.equal(calls, 0);
  assert.equal(h.client.isActive, false);
});

test("transport subscription failures do not expose arbitrary host error text", () => {
  const secret = "Bearer seeded-subscription-secret";
  const transport = {
    send() {},
    subscribe() { throw new Error(secret); }
  };
  assert.throws(
    () => createPluginClient(transport),
    error => error instanceof TypeError &&
      error.message === "transport subscription failed." &&
      !error.message.includes(secret) &&
      !error.stack.includes(secret)
  );
});


test("lifecycle listeners registered after session stop are not retained", () => {
  const h = harness();
  h.start();
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.stop",
    params: { reason: "host_shutdown" }
  });
  let calls = 0;
  const unsubscribe = h.client.onLifecycle(() => { calls += 1; });
  assert.equal(typeof unsubscribe, "function");
  assert.equal(unsubscribe(), false);
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.host_state_changed",
    params: { state: "ready" }
  });
  assert.equal(calls, 0);
  assert.equal(h.client.isActive, false);
});


test("lifecycle.start rejects capability versions outside the exact SDK pin", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0",
      pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 2 }],
      sessionContext: "test-session-context-0001"
    }
  });
  assert.equal(h.client.isActive, false);
  await assert.rejects(
    h.client.presentPanel({ title: "Pinned", body: "Unsupported grant must not activate" }),
    error => error.code === "SESSION_CLOSED"
  );
  assert.equal(h.sent.length, 0);
  assert.deepEqual(violations, ["malformed-or-unknown-lifecycle-event"]);
  h.client.dispose();
});

test("permission_changed cannot grant a capability at an unpinned version", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start([]);
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.permission_changed",
    params: { capabilityId: "ui.panel.present", version: 2, granted: true }
  });
  await assert.rejects(
    h.client.presentPanel({ title: "Pinned", body: "Unsupported grant must remain denied" }),
    error => error.code === "PERMISSION_DENIED"
  );
  assert.equal(h.sent.length, 0);
  assert.deepEqual(violations, ["malformed-or-unknown-lifecycle-event"]);
  h.client.dispose();
});

test("lifecycle listeners added during dispatch begin receiving events on the next event", () => {
  const h = harness();
  const received = [];
  let secondUnsubscribe;
  h.client.onLifecycle(event => {
    received.push("first:" + event.event);
    if (event.event === "lifecycle.host_state_changed" && !secondUnsubscribe) {
      secondUnsubscribe = h.client.onLifecycle(next => {
        received.push("second:" + next.event);
      });
    }
  });

  h.start();
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.host_state_changed",
    params: { state: "degraded" }
  });
  assert.deepEqual(received, [
    "first:lifecycle.start",
    "first:lifecycle.host_state_changed"
  ]);

  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.host_state_changed",
    params: { state: "ready" }
  });
  assert.deepEqual(received, [
    "first:lifecycle.start",
    "first:lifecycle.host_state_changed",
    "first:lifecycle.host_state_changed",
    "second:lifecycle.host_state_changed"
  ]);
  secondUnsubscribe();
  h.client.dispose();
});

test("reentrant transport events are delivered after all listeners observe the current event", () => {
  const h = harness();
  const order = [];
  let emitted = false;
  h.client.onLifecycle(event => {
    order.push("first:" + event.event);
    if (event.event === "lifecycle.start" && !emitted) {
      emitted = true;
      h.emit({
        protocol: SYNTAX_PROTOCOL_VERSION,
        type: "event",
        event: "lifecycle.host_state_changed",
        params: { state: "degraded" }
      });
    }
  });
  h.client.onLifecycle(event => {
    order.push("second:" + event.event);
  });

  h.start();
  assert.deepEqual(order, [
    "first:lifecycle.start",
    "second:lifecycle.start",
    "first:lifecycle.host_state_changed",
    "second:lifecycle.host_state_changed"
  ]);
  h.client.dispose();
});


test("synchronous stop during transport send rejects the request before a late re-entrant response", async () => {
  let listener;
  const violations = [];
  const transport = {
    send(message) {
      listener({
        protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.stop",
        params: { reason: "host_shutdown" }
      });
      listener({
        protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: message.id,
        ok: true, result: { panelId: "too-late", presentation: "accepted" }
      });
    },
    subscribe(callback) { listener = callback; return () => {}; }
  };
  const client = createPluginClient(transport, {
    onProtocolViolation: reason => violations.push(reason)
  });
  listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  const pending = client.presentPanel({ title: "Re-entrant", body: "Stop during send" });
  await assert.rejects(pending, error => error.code === "SESSION_CLOSED");
  assert.equal(client.isActive, false);
  assert.equal(client.outstandingRequestCount, 0);
  assert.deepEqual(violations, ["unknown-or-late-response"]);
  client.dispose();
});

test("a synchronous response followed by a transport throw settles only once", async () => {
  let listener;
  const transport = {
    send(message) {
      listener({
        protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: message.id,
        ok: true, result: { panelId: "sync-response", presentation: "accepted" }
      });
      throw new Error("host transport secret");
    },
    subscribe(callback) { listener = callback; return () => {}; }
  };
  const client = createPluginClient(transport);
  listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "test-session-context-0001"
    }
  });
  const pending = client.presentPanel({ title: "Synchronous", body: "Response before throw" });
  assert.deepEqual(await pending, { panelId: "sync-response", presentation: "accepted" });
  assert.equal(client.outstandingRequestCount, 0);
  client.dispose();
});


test("dispose from a lifecycle callback drops queued re-entrant transport messages", () => {
  let listener;
  const violations = [];
  const received = [];
  const transport = {
    send() {},
    subscribe(callback) { listener = callback; return () => {}; }
  };
  const client = createPluginClient(transport, {
    onProtocolViolation: reason => violations.push(reason)
  });
  client.onLifecycle(event => {
    received.push(event.event);
    if (event.event === "lifecycle.start") {
      listener({
        protocol: SYNTAX_PROTOCOL_VERSION, type: "event",
        event: "lifecycle.host_state_changed", params: { state: "degraded" }
      });
      client.dispose();
    }
  });
  listener({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [], sessionContext: "test-session-context-0001"
    }
  });
  assert.deepEqual(received, ["lifecycle.start"]);
  assert.deepEqual(violations, []);
  assert.equal(client.isActive, false);
  assert.equal(client.outstandingRequestCount, 0);
});


test("re-entrant inbound message queue is bounded, rejects pending work and terminates the client", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  const pending = h.client.presentPanel({ title: "Pending", body: "Must be rejected on overflow" });
  let nestedFloodStarted = false;
  let secondListenerCalls = 0;

  h.client.onLifecycle(event => {
    if (event.event !== "lifecycle.host_state_changed" || nestedFloodStarted) return;
    nestedFloodStarted = true;
    // A hostile/re-entrant transport attempts to enqueue more messages than the
    // SDK's fixed queue bound while the current lifecycle event is being delivered.
    for (let i = 0; i < 80; i++) h.emit(null);
  });
  h.client.onLifecycle(() => { secondListenerCalls += 1; });

  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event",
    event: "lifecycle.host_state_changed", params: { state: "degraded" }
  });

  await assert.rejects(pending, error =>
    error.code === "RESOURCE_LIMIT" &&
    error.message === "The inbound host message queue exceeded its limit."
  );
  assert.equal(h.client.isActive, false);
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.equal(h.subscriberCount, 0);
  assert.equal(secondListenerCalls, 0);
  assert.deepEqual(violations, ["inbound-message-queue-overflow"]);
  await assert.rejects(
    h.client.presentPanel({ title: "Closed", body: "Queue overflow" }),
    error => error.code === "SESSION_CLOSED"
  );

  // Detached transports and late callbacks cannot reactivate the terminated client.
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION, type: "event", event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0", pluginVersion: "1.0.0",
      grantedCapabilities: [{ id: "ui.panel.present", version: 1 }],
      sessionContext: "late-session-context-0001"
    }
  });
  assert.equal(h.client.isActive, false);
  assert.deepEqual(violations, ["inbound-message-queue-overflow"]);
});

test("queue overflow during synchronous transport subscription detaches after subscribe returns", () => {
  let listener;
  let unsubscribeCalls = 0;
  const violations = [];
  const transport = {
    send() {},
    subscribe(callback) {
      listener = callback;
      // The first malformed message invokes the diagnostic hook while receive()
      // is still processing. Re-enter there to exercise overflow before the
      // transport has returned its unsubscribe function.
      callback({ protocol: "invalid", type: "event" });
      return () => { unsubscribeCalls += 1; };
    }
  };
  const client = createPluginClient(transport, {
    onProtocolViolation(reason) {
      violations.push(reason);
      if (reason !== "invalid-envelope") return;
      for (let index = 0; index < 80; index += 1) listener(null);
    }
  });

  assert.equal(client.isActive, false);
  assert.equal(client.outstandingRequestCount, 0);
  assert.equal(unsubscribeCalls, 1);
  assert.deepEqual(violations, [
    "invalid-envelope",
    "inbound-message-queue-overflow"
  ]);
  client.dispose();
});


test("inbound messages are snapshotted before queued delivery to prevent host mutation races", () => {
  const h = harness();
  const observed = [];
  let queued;
  h.client.onLifecycle(event => {
    if (event.event === "lifecycle.start") {
      queued = {
        protocol: SYNTAX_PROTOCOL_VERSION,
        type: "event",
        event: "lifecycle.host_state_changed",
        params: { state: "degraded" }
      };
      h.emit(queued);
      queued.params.state = "offline";
    } else {
      observed.push(event.params.state);
    }
  });
  h.start([]);
  assert.deepEqual(observed, ["degraded"]);
  h.client.dispose();
});

test("oversized inbound host messages fail closed and reject pending requests", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start();
  const pending = h.client.presentPanel({ title: "Pending", body: "Must not hang" });
  const requestId = h.sent[0].id;
  assert.doesNotThrow(() => h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "response",
    id: requestId,
    ok: true,
    result: { panelId: "p".repeat(70 * 1024), presentation: "accepted" }
  }));
  await assert.rejects(pending, error =>
    error.code === "RESOURCE_LIMIT" &&
    error.message === "The inbound host message exceeded the SDK resource limit."
  );
  assert.equal(h.client.isActive, false);
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.equal(h.subscriberCount, 0);
  assert.deepEqual(violations, ["inbound-message-resource-limit"]);
});

test("hostile inbound accessors fail closed without exposing attacker-controlled errors", async () => {
  const secret = "Bearer hostile-inbound-getter-secret";
  const violations = [];
  const h = harness({ onProtocolViolation: value => violations.push(value) });
  h.start();
  const pending = h.client.presentPanel({ title: "Pending", body: "Must reject" });
  const response = { protocol: SYNTAX_PROTOCOL_VERSION, type: "response", id: h.sent[0].id, ok: true };
  Object.defineProperty(response, "result", {
    enumerable: true,
    get() { throw new Error(secret); }
  });
  assert.doesNotThrow(() => h.emit(response));
  await assert.rejects(pending, error =>
    error.code === "INVALID_MESSAGE" &&
    error.message === "The inbound host message could not be safely inspected." &&
    !error.message.includes(secret) &&
    !error.stack.includes(secret)
  );
  assert.equal(h.client.isActive, false);
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.equal(h.subscriberCount, 0);
  assert.deepEqual(violations, ["invalid-inbound-message"]);
});

test("inbound snapshot treats __proto__ as inert data without prototype mutation", async () => {
  const violations = [];
  const h = harness({ onProtocolViolation: reason => violations.push(reason) });
  h.start();
  const pending = h.client.presentPanel({ title: "Prototype", body: "Must reject extra result field" });
  const result = { panelId: "unexpected", presentation: "accepted" };
  Object.defineProperty(result, "__proto__", {
    value: { polluted: true },
    enumerable: true,
    configurable: true
  });
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "response",
    id: h.sent[0].id,
    ok: true,
    result
  });

  await assert.rejects(pending, error => error.code === "INVALID_MESSAGE");
  assert.equal(Object.getPrototypeOf(result), Object.prototype);
  assert.equal(Object.prototype.polluted, undefined);
  assert.equal(({}).polluted, undefined);
  assert.equal(h.client.isActive, true);
  assert.deepEqual(violations, ["method-result-mismatch"]);
  h.client.dispose();
});


test("lifecycle listener registration is bounded and releases capacity on unsubscribe", () => {
  const h = harness();
  const calls = [];
  const listeners = Array.from({ length: 64 }, (_, index) => () => calls.push(index));
  const unsubscribe = listeners.map(listener => h.client.onLifecycle(listener));

  // Re-registering an existing callback must not consume an additional slot.
  assert.doesNotThrow(() => h.client.onLifecycle(listeners[0]));
  assert.throws(
    () => h.client.onLifecycle(() => {}),
    error => error instanceof SyntaxPluginError &&
      error.code === "RESOURCE_LIMIT" &&
      error.message === "The maximum number of lifecycle listeners has been reached."
  );

  // Removing a callback frees exactly one slot for a new listener.
  assert.equal(unsubscribe[0](), true);
  const replacement = () => calls.push("replacement");
  assert.doesNotThrow(() => h.client.onLifecycle(replacement));
  h.start([]);
  assert.equal(calls.length, 64);
  assert.equal(calls.includes(0), false);
  assert.equal(calls.includes("replacement"), true);
  h.client.dispose();
});


test("lifecycle.stop delivers the terminal event and releases registered listeners", () => {
  const h = harness();
  const received = [];
  const unsubscribe = h.client.onLifecycle(event => received.push(event.event));

  h.start([]);
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.stop",
    params: { reason: "host_shutdown" }
  });

  assert.deepEqual(received, ["lifecycle.start", "lifecycle.stop"]);
  assert.equal(unsubscribe(), false);
  const lateUnsubscribe = h.client.onLifecycle(() => {});
  assert.equal(lateUnsubscribe(), false);
  h.client.dispose();
});
