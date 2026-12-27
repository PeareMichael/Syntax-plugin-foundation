import test from "node:test";
import assert from "node:assert/strict";
import {
  createPluginClient,
  SyntaxPluginError,
  SYNTAX_PROTOCOL_VERSION
} from "../../packages/sdk/src/index.js";
import { runUniversalDiagnostics } from "../../plugins/universal-diagnostics/plugin/main.js";

const CAPABILITY = "diagnostics.report.present";
const SECRET = "private-report-content-or-host-stack-must-not-leak";

function harness(granted = [CAPABILITY]) {
  const sent = [];
  const listeners = new Set();
  const transport = {
    send(message) { sent.push(message); },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  };
  const client = createPluginClient(transport, { requestIdFactory: () => "diag-0001" });
  const emit = message => { for (const listener of [...listeners]) listener(message); };
  emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.start",
    params: {
      hostApiVersion: "1.1.0",
      pluginVersion: "0.1.0",
      grantedCapabilities: granted.map(id => ({ id, version: 1 })),
      sessionContext: "local-diagnostics-test-session"
    }
  });
  return { client, sent, emit };
}

function acceptedResponse(reportId = "opaque-report-1") {
  return { reportId, presentation: "accepted" };
}

function reply(h, message, result) {
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "response",
    id: message.id,
    ok: true,
    result
  });
}

test("SIMULATED / LOCAL ONLY: default invocation sends one overview request and returns only opaque acknowledgement", async () => {
  const h = harness();
  const pending = runUniversalDiagnostics(h.client);
  assert.equal(h.sent.length, 1);
  assert.deepEqual(h.sent[0], {
    protocol: "syntax.plugin/1",
    type: "request",
    id: "diag-0001",
    method: "diagnostics.report.present",
    params: { detailLevel: "overview" }
  });
  reply(h, h.sent[0], acceptedResponse());
  const result = await pending;
  assert.deepEqual(result, { status: "accepted", reportId: "opaque-report-1" });
  assert.equal(Object.isFrozen(result), true);
  assert.equal(h.sent.length, 1);
});

test("SIMULATED / LOCAL ONLY: one diagnostics request is allowed per client launch", async () => {
  const h = harness();
  const firstPending = runUniversalDiagnostics(h.client);
  assert.equal(h.sent.length, 1);

  const duplicate = await runUniversalDiagnostics(h.client);
  assert.equal(duplicate.status, "unavailable");
  assert.equal(duplicate.diagnostic.code, "RESOURCE_LIMIT");
  assert.equal(h.sent.length, 1);

  reply(h, h.sent[0], acceptedResponse("opaque-once-only"));
  assert.deepEqual(await firstPending, { status: "accepted", reportId: "opaque-once-only" });
  const later = await runUniversalDiagnostics(h.client, { detailLevel: "detailed" });
  assert.equal(later.diagnostic.code, "RESOURCE_LIMIT");
  assert.equal(h.sent.length, 1);
});

test("SIMULATED / LOCAL ONLY: detailed mode is passed through without requesting other capabilities", async () => {
  const h = harness();
  const pending = runUniversalDiagnostics(h.client, { detailLevel: "detailed" });
  assert.equal(h.sent.length, 1);
  assert.equal(h.sent[0].method, "diagnostics.report.present");
  assert.deepEqual(h.sent[0].params, { detailLevel: "detailed" });
  assert.deepEqual(h.sent.map(item => item.method), ["diagnostics.report.present"]);
  reply(h, h.sent[0], acceptedResponse("opaque-detailed-2"));
  assert.deepEqual(await pending, { status: "accepted", reportId: "opaque-detailed-2" });
});

test("SIMULATED / LOCAL ONLY: permission denial is denied, not reported as a pass, and does not retry", async () => {
  const h = harness([]);
  const resultPromise = runUniversalDiagnostics(h.client);
  const result = await resultPromise;
  assert.equal(result.status, "denied");
  assert.equal(result.diagnostic.code, "PERMISSION_DENIED");
  assert.equal(result.diagnostic.message.includes(SECRET), false);
  assert.equal(h.sent.length, 0);
});

test("SIMULATED / LOCAL ONLY: closed session maps to a safe unavailable result", async () => {
  const h = harness();
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.stop",
    params: { reason: "host_shutdown" }
  });
  const result = await runUniversalDiagnostics(h.client);
  assert.equal(result.status, "unavailable");
  assert.equal(result.diagnostic.code, "SESSION_CLOSED");
  assert.equal(h.sent.length, 0);
});

test("SIMULATED / LOCAL ONLY: request timeout is mapped without leaking host text or retrying", async () => {
  let calls = 0;
  const client = {
    async presentDiagnosticsReport() {
      calls += 1;
      throw new SyntaxPluginError("REQUEST_TIMEOUT", SECRET);
    }
  };
  const result = await runUniversalDiagnostics(client);
  assert.equal(result.status, "unavailable");
  assert.equal(result.diagnostic.code, "REQUEST_TIMEOUT");
  assert.equal(result.diagnostic.message.includes(SECRET), false);
  assert.equal(calls, 1);
});

test("SIMULATED / LOCAL ONLY: malformed acknowledgements and report payloads are rejected", async () => {
  for (const response of [
    { reportId: "opaque-report-3", presentation: "accepted", reportBody: SECRET },
    { reportId: "../private", presentation: "accepted" },
    { reportId: "opaque-report-4", presentation: "pending" },
    { reportId: 123, presentation: "accepted" },
    null
  ]) {
    const result = await runUniversalDiagnostics({
      async presentDiagnosticsReport() { return response; }
    });
    assert.equal(result.status, "unavailable");
    assert.equal(result.diagnostic.code, "INVALID_MESSAGE");
    assert.equal(JSON.stringify(result).includes(SECRET), false);
  }
});

test("SIMULATED / LOCAL ONLY: unknown and arbitrary errors become fixed safe diagnostics", async () => {
  for (const thrown of [
    new SyntaxPluginError("NOT_A_PROTOCOL_CODE", SECRET),
    { code: "PERMISSION_DENIED", message: SECRET, stack: SECRET },
    SECRET,
    null
  ]) {
    const result = await runUniversalDiagnostics({
      async presentDiagnosticsReport() { throw thrown; }
    });
    assert.equal(result.status, "unavailable");
    assert.equal(result.diagnostic.code, "INTERNAL_ERROR");
    assert.equal(result.diagnostic.message.includes(SECRET), false);
    assert.equal(JSON.stringify(result).includes(SECRET), false);
  }
});

test("SIMULATED / LOCAL ONLY: invalid detail levels and missing clients never call a transport", async () => {
  let calls = 0;
  const client = { async presentDiagnosticsReport() { calls += 1; return acceptedResponse(); } };
  const invalid = await runUniversalDiagnostics(client, { detailLevel: "all" });
  assert.equal(invalid.status, "unavailable");
  assert.equal(invalid.diagnostic.code, "INVALID_PARAMS");
  const missing = await runUniversalDiagnostics(null);
  assert.equal(missing.status, "unavailable");
  assert.equal(missing.diagnostic.code, "SESSION_CLOSED");
  assert.equal(calls, 0);
});

test("SIMULATED / LOCAL ONLY: permission revocation rejects an in-flight report request", async () => {
  const h = harness();
  const pending = runUniversalDiagnostics(h.client);
  assert.equal(h.sent.length, 1);
  h.emit({
    protocol: SYNTAX_PROTOCOL_VERSION,
    type: "event",
    event: "lifecycle.permission_changed",
    params: { capabilityId: CAPABILITY, version: 1, granted: false }
  });
  const result = await pending;
  assert.equal(result.status, "denied");
  assert.equal(result.diagnostic.code, "PERMISSION_DENIED");
  assert.equal(h.client.outstandingRequestCount, 0);
  assert.equal(h.sent.length, 1);
});


test("SIMULATED / LOCAL ONLY: a fresh SDK client for a later launch gets its own single request allowance", async () => {
  const firstLaunch = harness();
  const firstPending = runUniversalDiagnostics(firstLaunch.client);
  reply(firstLaunch, firstLaunch.sent[0], acceptedResponse("first-launch-report"));
  assert.deepEqual(await firstPending, {
    status: "accepted",
    reportId: "first-launch-report"
  });

  const laterLaunch = harness();
  const laterPending = runUniversalDiagnostics(laterLaunch.client);
  assert.equal(laterLaunch.sent.length, 1);
  assert.equal(laterLaunch.sent[0].method, "diagnostics.report.present");
  reply(laterLaunch, laterLaunch.sent[0], acceptedResponse("later-launch-report"));
  assert.deepEqual(await laterPending, {
    status: "accepted",
    reportId: "later-launch-report"
  });

  assert.equal(firstLaunch.sent.length, 1);
  assert.equal(laterLaunch.sent.length, 1);
});

test("SIMULATED / LOCAL ONLY: hostile acknowledgement proxies and getters fail closed without leaking host text", async () => {
  const secret = "Bearer hostile-diagnostics-acknowledgement-secret";
  const hostileProxy = new Proxy({}, {
    ownKeys() { throw new Error(secret); }
  });
  const hostileGetter = Object.defineProperties({}, {
    reportId: { enumerable: true, get() { throw new Error(secret); } },
    presentation: { enumerable: true, value: "accepted" }
  });

  for (const response of [hostileProxy, hostileGetter]) {
    const result = await runUniversalDiagnostics({
      async presentDiagnosticsReport() { return response; }
    });
    assert.equal(result.status, "unavailable");
    assert.equal(result.diagnostic.code, "INTERNAL_ERROR");
    assert.equal(result.diagnostic.message, "An internal plugin or host error occurred.");
    assert.equal(JSON.stringify(result).includes(secret), false);
  }
});


test("SIMULATED / LOCAL ONLY: hostile client and options getters fail closed without dispatch or secret leakage", async () => {
  const secret = "Bearer hostile-client-property-secret";
  const hostileClient = new Proxy({}, {
    get() { throw new Error(secret); }
  });
  const hostileOptions = new Proxy({}, {
    get() { throw new Error(secret); }
  });

  for (const [client, options] of [
    [hostileClient, undefined],
    [{ async presentDiagnosticsReport() { throw new Error("must not dispatch"); } }, hostileOptions]
  ]) {
    const result = await runUniversalDiagnostics(client, options);
    assert.equal(result.status, "unavailable");
    assert.equal(result.diagnostic.code, "INTERNAL_ERROR");
    assert.equal(result.diagnostic.message, "An internal plugin or host error occurred.");
    assert.equal(JSON.stringify(result).includes(secret), false);
  }
});
