import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const REPORT_PATH = new URL("../../docs/contracts/fixtures/diagnostics-report-v1/valid-detailed.json", import.meta.url);
const BASE_REPORT = JSON.parse(readFileSync(REPORT_PATH, "utf8"));
const MAX_REPORT_BYTES = 128 * 1024;
const DESTINATION = "syntax-diagnostics-primary";
const OTHER_DESTINATION = "syntax-diagnostics-secondary";
const NOW = "2026-12-26T23:40:00Z";
const SECRET = "Bearer host-only-secret-must-never-escape";

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function digest(report) {
  // Deterministic fixture property order; production hosts MUST use RFC 8785/JCS.
  return createHash("sha256").update(JSON.stringify(report), "utf8").digest("hex");
}
function containsIpv6(value) {
  const candidates = value.match(/(?<![\\w.])[0-9A-Fa-f:]{2,}(?![\\w.])/g) ?? [];
  return candidates.some(candidate => candidate.includes("::") || candidate.split(":").length === 8);
}
function sensitiveText(value) {
  return /https?:\/\/|\b[A-Z][A-Z0-9+.-]{0,31}:[^\s]*|\bwww\.|\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\bBearer\s+\S+|-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:^|[\s])(?:[A-Z]:\\|\\\\)[^\s]+|\\\\[^\\\s]+\\[^\\\s]+|\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16})\b|\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b|(?:^|[\s=:])(?:\/[A-Za-z0-9._-]+){2,}(?:$|[\s])|(?<![\w.])(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}(?![\w.])|(?<![0-9A-F])(?:[0-9A-F]{2}[:-]){5}[0-9A-F]{2}(?![0-9A-F])|\b(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+(?:COM|NET|ORG|IO|DEV|APP|CO|UK|GOV|EDU|INVALID|TEST|INTERNAL|LOCAL|CORP|LAN|HOME)(?::\d{1,5})?\b/i.test(value) || containsIpv6(value);
}
function validUtcTimestamp(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?Z$/.exec(value);
  if (!match) return false;
  const [, datePart, hour, minute, second] = match;
  const calendarDate = new Date(datePart + "T00:00:00.000Z");
  if (!Number.isFinite(calendarDate.getTime()) || calendarDate.toISOString().slice(0, 10) !== datePart) return false;
  if (Number(hour) > 23 || Number(minute) > 59 || Number(second) > 59) return false;
  return Number.isFinite(Date.parse(value));
}
function reportErrors(report) {
  const errors = [];
  if (!report || typeof report !== "object" || Array.isArray(report)) return ["invalid-report"];
  const redaction = report.redaction;
  if (!redaction || redaction.policyVersion !== 1 || redaction.applied !== true ||
      redaction.rawLogsIncluded !== false || redaction.rawExceptionTextIncluded !== false ||
      redaction.personalDataIncluded !== false) errors.push("redaction-policy-failed");
  const visit = value => {
    if (typeof value === "string" && sensitiveText(value)) errors.push("sensitive-text");
    else if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") Object.values(value).forEach(visit);
  };
  visit(report);

  // A detailed report may truncate its visible inventory, but aggregate counts
  // must never be lower than the records that are actually included.
  const runtimeCounts = report.sections?.pluginRuntime?.counts;
  const visiblePluginCounts = { enabled: 0, disabled: 0, failed: 0 };
  const visibleStateMap = { enabled: "enabled", "installed-disabled": "disabled", failed: "failed" };
  for (const plugin of report.plugins ?? []) {
    const aggregateState = visibleStateMap[plugin.state];
    if (aggregateState) visiblePluginCounts[aggregateState] += 1;
  }
  for (const [state, count] of Object.entries(visiblePluginCounts)) {
    if (runtimeCounts && runtimeCounts[state] < count) errors.push("inconsistent-plugin-counts");
  }

  const permissionCounts = report.sections?.permissions;
  const visiblePermissionCounts = { granted: 0, denied: 0, revoked: 0, notRequested: 0 };
  const permissionStateMap = {
    granted: "granted", denied: "denied", revoked: "revoked", "not-requested": "notRequested"
  };
  for (const plugin of report.plugins ?? []) {
    for (const capability of plugin.capabilities ?? []) {
      const aggregateState = permissionStateMap[capability.grantState];
      if (aggregateState) visiblePermissionCounts[aggregateState] += 1;
    }
  }
  for (const [state, count] of Object.entries(visiblePermissionCounts)) {
    if (permissionCounts && permissionCounts[state] < count) errors.push("inconsistent-permission-counts");
  }
  return errors;
}

/**
 * Test-only reference model for the host-internal port in
 * GITHUB_REPORT_PUBLISHER_INTERFACE_V1.md. This is not production host code.
 */
function fakeHostPublisher({ provider, now = NOW } = {}) {
  const localReports = new Map([[BASE_REPORT.reportId, clone(BASE_REPORT)]]);
  const calls = [];
  const completed = new Map();
  const inFlight = new Map();
  const boundOperations = new Map();
  const usedReceipts = new Map();
  const destinations = new Map([
    [DESTINATION, "Configured SYNTAX report destination"],
    [OTHER_DESTINATION, "Configured secondary SYNTAX report destination"]
  ]);

  function validate(report) {
    const bytes = Buffer.byteLength(JSON.stringify(report), "utf8");
    if (bytes > MAX_REPORT_BYTES) return "REPORT_TOO_LARGE";
    if (reportErrors(report).length) return "REPORT_REJECTED";
    return null;
  }

  return {
    localReports,
    calls,
    async preview({ report, destinationId }) {
      const failure = validate(report);
      if (failure) return { status: "rejected", code: failure };
      const label = destinations.get(destinationId);
      if (!label) return { status: "rejected", code: "DESTINATION_NOT_ALLOWED" };
      return { status: "ready", destinationLabel: label, reportBytes: Buffer.byteLength(JSON.stringify(report), "utf8"), operation: "create_or_update_report" };
    },
    async publish({ report, destinationId, idempotencyKey, approval }) {
      const failure = validate(report);
      if (failure) return { status: "failed", code: failure };
      if (!destinations.has(destinationId)) return { status: "failed", code: "DESTINATION_NOT_ALLOWED" };
      if (!approval) return { status: "failed", code: "CONSENT_REQUIRED" };
      const reportDigest = digest(report);
      const approvedAt = validUtcTimestamp(approval.approvedAt) ? Date.parse(approval.approvedAt) : NaN;
      const expiresAt = validUtcTimestamp(approval.expiresAt) ? Date.parse(approval.expiresAt) : NaN;
      if (approval.destinationId !== destinationId || approval.reportDigest !== reportDigest || !approval.receiptId ||
          !Number.isFinite(approvedAt) || !Number.isFinite(expiresAt) ||
          approvedAt > Date.parse(now) || expiresAt <= Date.parse(now) || expiresAt <= approvedAt) {
        return { status: "failed", code: "CONSENT_EXPIRED" };
      }
      if (!/^[a-f0-9]{64}$/.test(idempotencyKey || "")) return { status: "failed", code: "IDEMPOTENCY_CONFLICT" };
      const operationBinding = boundOperations.get(idempotencyKey);
      if (operationBinding && (operationBinding.reportDigest !== reportDigest || operationBinding.destinationId !== destinationId)) {
        return { status: "failed", code: "IDEMPOTENCY_CONFLICT" };
      }
      if (typeof approval.receiptId !== "string" || !approval.receiptId.trim() || approval.receiptId.length > 256) {
        return { status: "failed", code: "CONSENT_EXPIRED" };
      }
      const receiptBinding = usedReceipts.get(approval.receiptId);
      if (receiptBinding && (receiptBinding.idempotencyKey !== idempotencyKey ||
          receiptBinding.reportDigest !== reportDigest || receiptBinding.destinationId !== destinationId)) {
        return { status: "failed", code: "CONSENT_EXPIRED" };
      }
      // Keep the operation binding after provider failure so a key can only ever
      // identify one report/destination. Retries of that exact operation remain valid.
      boundOperations.set(idempotencyKey, { reportDigest, destinationId });
      usedReceipts.set(approval.receiptId, { idempotencyKey, reportDigest, destinationId });
      const prior = completed.get(idempotencyKey);
      if (prior) {
        return { status: "already_published", publicationId: prior.publicationId, publishedAt: prior.publishedAt };
      }
      const pending = inFlight.get(idempotencyKey);
      if (pending) {
        const result = await pending.promise;
        return result.status === "published" ? { status: "already_published", publicationId: result.publicationId, publishedAt: result.publishedAt } : result;
      }
      const request = { operation: "create_or_update_report", report: clone(report), destinationId, idempotencyKey };
      calls.push(request);
      const promise = (async () => {
        let result;
        try { result = await provider.publish(request); }
        catch { return { status: "failed", code: "PROVIDER_UNAVAILABLE" }; }
        if (!result || result.status !== "published" || typeof result.publicationId !== "string" ||
            !result.publicationId.trim() || result.publicationId.length > 256) {
          return { status: "failed", code: result?.code === "CREDENTIALS_UNAVAILABLE" ? "CREDENTIALS_UNAVAILABLE" : "PROVIDER_UNAVAILABLE" };
        }
        const saved = { reportDigest, destinationId, publicationId: result.publicationId, publishedAt: now };
        completed.set(idempotencyKey, saved);
        return { status: "published", publicationId: saved.publicationId, publishedAt: saved.publishedAt };
      })();
      inFlight.set(idempotencyKey, { reportDigest, destinationId, promise });
      try { return await promise; }
      finally { if (inFlight.get(idempotencyKey)?.promise === promise) inFlight.delete(idempotencyKey); }
    }
  };
}
function approvalFor(report = BASE_REPORT, destinationId = DESTINATION, overrides = {}) {
  return {
    receiptId: "host-receipt-test-only",
    reportDigest: digest(report),
    destinationId,
    approvedAt: "2026-12-26T23:39:00Z",
    expiresAt: "2026-12-26T23:45:00Z",
    ...overrides
  };
}
const successProvider = calls => ({
  async publish(request) {
    calls?.push(request);
    return { status: "published", publicationId: "provider-record-1" };
  }
});

test("CONTRACT REFERENCE / SIMULATED: preview is read-only and never calls the provider", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const result = await host.preview({ report: BASE_REPORT, destinationId: DESTINATION });
  assert.equal(result.status, "ready");
  assert.equal(result.operation, "create_or_update_report");
  assert.equal(providerCalls.length, 0);
  assert.equal(host.calls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: unconfigured destinations are denied", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const result = await host.preview({ report: BASE_REPORT, destinationId: "https://attacker.invalid/repo" });
  assert.deepEqual(result, { status: "rejected", code: "DESTINATION_NOT_ALLOWED" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: missing or mismatched consent never invokes the provider", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const missing = await host.publish({ report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT) });
  const mismatched = await host.publish({
    report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT),
    approval: approvalFor(BASE_REPORT, "different-destination")
  });
  assert.deepEqual(missing, { status: "failed", code: "CONSENT_REQUIRED" });
  assert.deepEqual(mismatched, { status: "failed", code: "CONSENT_EXPIRED" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: consent must bind the exact sanitised report digest", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const approval = approvalFor(BASE_REPORT, DESTINATION, {
    reportDigest: createHash("sha256").update("different-report").digest("hex")
  });
  const result = await host.publish({
    report: BASE_REPORT,
    destinationId: DESTINATION,
    idempotencyKey: digest(BASE_REPORT),
    approval
  });
  assert.deepEqual(result, { status: "failed", code: "CONSENT_EXPIRED" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: malformed idempotency keys are rejected before provider invocation", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  for (const idempotencyKey of ["", "not-a-digest", "A".repeat(64), "f".repeat(63)]) {
    const result = await host.publish({
      report: BASE_REPORT,
      destinationId: DESTINATION,
      idempotencyKey,
      approval: approvalFor()
    });
    assert.deepEqual(result, { status: "failed", code: "IDEMPOTENCY_CONFLICT" });
  }
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: expired consent is rejected", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const result = await host.publish({
    report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT),
    approval: approvalFor(BASE_REPORT, DESTINATION, { expiresAt: "2026-12-26T23:39:59Z" })
  });
  assert.deepEqual(result, { status: "failed", code: "CONSENT_EXPIRED" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: malformed, non-UTC, future or non-positive consent windows are rejected", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const cases = [
    { approvedAt: "not-a-date" },
    { expiresAt: "not-a-date" },
    { approvedAt: "2026-02-31T23:39:00Z" },
    { expiresAt: "2026-12-26T24:00:00Z" },
    { approvedAt: "2026-12-26T23:39:00+00:00" },
    { approvedAt: "2026-12-26T23:41:00Z" },
    { expiresAt: "2026-12-26T23:39:00Z" }
  ];
  for (const overrides of cases) {
    const result = await host.publish({
      report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT),
      approval: approvalFor(BASE_REPORT, DESTINATION, overrides)
    });
    assert.deepEqual(result, { status: "failed", code: "CONSENT_EXPIRED" });
  }
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: empty or oversized provider publication IDs are rejected", async () => {
  for (const publicationId of ["", "   ", "x".repeat(257)]) {
    const host = fakeHostPublisher({ provider: { async publish() { return { status: "published", publicationId }; } } });
    const result = await host.publish({
      report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT),
      approval: approvalFor()
    });
    assert.deepEqual(result, { status: "failed", code: "PROVIDER_UNAVAILABLE" });
  }
});

test("CONTRACT REFERENCE / SIMULATED: false redaction claims and sensitive free text are rejected", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const falseClaim = clone(BASE_REPORT);
  falseClaim.redaction.personalDataIncluded = true;
  const sensitive = clone(BASE_REPORT);
  sensitive.plugins[0].displayName = "Plugin https://private.invalid/path";
  assert.deepEqual(await host.preview({ report: falseClaim, destinationId: DESTINATION }), { status: "rejected", code: "REPORT_REJECTED" });
  assert.deepEqual(await host.preview({ report: sensitive, destinationId: DESTINATION }), { status: "rejected", code: "REPORT_REJECTED" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: Windows paths, GitHub tokens and JWT-like values are rejected", async () => {
  const host = fakeHostPublisher({ provider: successProvider() });
  for (const value of [
    "Plugin C:\\Users\\test\\private\\config.json",
    "Plugin github_pat_ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
    "Plugin eyJabcdefghij.abcdefghij.abcdefghij"
  ]) {
    const report = clone(BASE_REPORT);
    report.plugins[0].displayName = value;
    assert.deepEqual(await host.preview({ report, destinationId: DESTINATION }), { status: "rejected", code: "REPORT_REJECTED" });
  }
});

test("CONTRACT REFERENCE / SIMULATED: inconsistent visible plugin and permission aggregates are rejected before provider invocation", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const invalidPluginCounts = clone(BASE_REPORT);
  invalidPluginCounts.plugins[0].state = "failed";
  const pluginResult = await host.publish({
    report: invalidPluginCounts,
    destinationId: DESTINATION,
    idempotencyKey: digest(invalidPluginCounts),
    approval: approvalFor(invalidPluginCounts)
  });
  const invalidPermissionCounts = clone(BASE_REPORT);
  invalidPermissionCounts.plugins[0].capabilities[0].grantState = "revoked";
  const permissionResult = await host.publish({
    report: invalidPermissionCounts,
    destinationId: DESTINATION,
    idempotencyKey: digest(invalidPermissionCounts),
    approval: approvalFor(invalidPermissionCounts)
  });
  const invalidNotRequestedCounts = clone(BASE_REPORT);
  invalidNotRequestedCounts.plugins[0].capabilities[0].grantState = "not-requested";
  invalidNotRequestedCounts.sections.permissions.notRequested = 0;
  const notRequestedResult = await host.publish({
    report: invalidNotRequestedCounts,
    destinationId: DESTINATION,
    idempotencyKey: digest(invalidNotRequestedCounts),
    approval: approvalFor(invalidNotRequestedCounts)
  });
  assert.deepEqual(pluginResult, { status: "failed", code: "REPORT_REJECTED" });
  assert.deepEqual(permissionResult, { status: "failed", code: "REPORT_REJECTED" });
  assert.deepEqual(notRequestedResult, { status: "failed", code: "REPORT_REJECTED" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: oversized reports are rejected before provider invocation", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const oversized = clone(BASE_REPORT);
  oversized.plugins = Array.from({ length: 128 }, (_, i) => ({
    ...clone(BASE_REPORT.plugins[0]), pluginId: "org.example.syntax.plugin-" + i,
    displayName: "x".repeat(80)
  }));
  oversized.padding = "x".repeat(MAX_REPORT_BYTES + 1);
  const result = await host.preview({ report: oversized, destinationId: DESTINATION });
  assert.deepEqual(result, { status: "rejected", code: "REPORT_TOO_LARGE" });
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: adapter receives only bounded host-owned fields, never credentials or arbitrary destination paths", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const result = await host.publish({
    report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT),
    approval: approvalFor()
  });
  assert.equal(result.status, "published");
  assert.deepEqual(Object.keys(providerCalls[0]).sort(), ["destinationId", "idempotencyKey", "operation", "report"]);
  assert.equal(JSON.stringify(providerCalls[0]).includes("host-only-secret"), false);
  assert.equal(JSON.stringify(providerCalls[0]).includes("https://"), false);
});

test("CONTRACT REFERENCE / SIMULATED: retries are idempotent and conflicting reuse is rejected", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const idempotencyKey = digest(BASE_REPORT);
  const input = { report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey, approval: approvalFor() };
  const first = await host.publish(input);
  const retry = await host.publish(input);
  const changed = clone(BASE_REPORT);
  changed.overallStatus = "unknown";
  const conflict = await host.publish({
    report: changed, destinationId: DESTINATION, idempotencyKey, approval: approvalFor(changed)
  });
  assert.equal(first.status, "published");
  assert.equal(retry.status, "already_published");
  assert.deepEqual(conflict, { status: "failed", code: "IDEMPOTENCY_CONFLICT" });
  assert.equal(providerCalls.length, 1);
});

test("CONTRACT REFERENCE / SIMULATED: missing credentials map to a fixed code without leaking provider details or losing the local report", async () => {
  const host = fakeHostPublisher({ provider: { async publish() { return { status: "failed", code: "CREDENTIALS_UNAVAILABLE", message: SECRET }; } } });
  const before = JSON.stringify(host.localReports.get(BASE_REPORT.reportId));
  const result = await host.publish({ report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT), approval: approvalFor() });
  assert.deepEqual(result, { status: "failed", code: "CREDENTIALS_UNAVAILABLE" });
  assert.equal(JSON.stringify(result).includes(SECRET), false);
  assert.equal(JSON.stringify(host.localReports.get(BASE_REPORT.reportId)), before);
});

test("CONTRACT REFERENCE / SIMULATED: provider outage leaves the local report intact", async () => {
  const host = fakeHostPublisher({ provider: { async publish() { throw new Error(SECRET); } } });
  const before = JSON.stringify(host.localReports.get(BASE_REPORT.reportId));
  const result = await host.publish({
    report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT), approval: approvalFor()
  });
  assert.deepEqual(result, { status: "failed", code: "PROVIDER_UNAVAILABLE" });
  assert.equal(JSON.stringify(host.localReports.get(BASE_REPORT.reportId)), before);
  assert.equal(JSON.stringify(result).includes(SECRET), false);
});

test("CONTRACT REFERENCE / SIMULATED: one approval receipt cannot authorize a second operation", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const firstKey = digest(BASE_REPORT);
  const approval = approvalFor();
  const first = await host.publish({ report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: firstKey, approval });
  const secondKey = createHash("sha256").update("different operation").digest("hex");
  const replay = await host.publish({ report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: secondKey, approval });
  assert.equal(first.status, "published");
  assert.deepEqual(replay, { status: "failed", code: "CONSENT_EXPIRED" });
  assert.equal(providerCalls.length, 1);
});

test("CONTRACT REFERENCE / SIMULATED: concurrent retries coalesce to one provider write", async () => {
  const providerCalls = [];
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const host = fakeHostPublisher({ provider: { async publish(request) { providerCalls.push(request); await gate; return { status: "published", publicationId: "provider-concurrent-1" }; } } });
  const input = { report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT), approval: approvalFor() };
  const first = host.publish(input);
  const second = host.publish(input);
  await Promise.resolve();
  release();
  const results = await Promise.all([first, second]);
  assert.equal(providerCalls.length, 1);
  assert.deepEqual(results.map(result => result.status).sort(), ["already_published", "published"]);
});

test("CONTRACT REFERENCE / SIMULATED: failed publication can retry the same bound operation", async () => {
  let attempts = 0;
  const host = fakeHostPublisher({ provider: { async publish() { attempts += 1; if (attempts === 1) throw new Error(SECRET); return { status: "published", publicationId: "provider-retry-1" }; } } });
  const input = { report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT), approval: approvalFor() };
  const first = await host.publish(input);
  const retry = await host.publish(input);
  assert.deepEqual(first, { status: "failed", code: "PROVIDER_UNAVAILABLE" });
  assert.equal(retry.status, "published");
  assert.equal(attempts, 2);
});

test("CONTRACT REFERENCE / SIMULATED: an idempotency key stays bound after provider failure", async () => {
  let attempts = 0;
  const host = fakeHostPublisher({ provider: { async publish() { attempts += 1; throw new Error(SECRET); } } });
  const idempotencyKey = digest(BASE_REPORT);
  const first = await host.publish({
    report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey, approval: approvalFor()
  });
  const changed = clone(BASE_REPORT);
  changed.overallStatus = "unknown";
  const conflict = await host.publish({
    report: changed, destinationId: DESTINATION, idempotencyKey, approval: approvalFor(changed)
  });
  const destinationConflict = await host.publish({
    report: BASE_REPORT, destinationId: OTHER_DESTINATION, idempotencyKey,
    approval: approvalFor(BASE_REPORT, OTHER_DESTINATION, { receiptId: "different-host-receipt" })
  });
  assert.deepEqual(first, { status: "failed", code: "PROVIDER_UNAVAILABLE" });
  assert.deepEqual(conflict, { status: "failed", code: "IDEMPOTENCY_CONFLICT" });
  assert.deepEqual(destinationConflict, { status: "failed", code: "IDEMPOTENCY_CONFLICT" });
  assert.equal(attempts, 1);
});

test("CONTRACT REFERENCE / SIMULATED: an approval receipt remains bound to report and destination after provider failure", async () => {
  let attempts = 0;
  const host = fakeHostPublisher({ provider: { async publish() { attempts += 1; throw new Error(SECRET); } } });
  const approval = approvalFor();
  const first = await host.publish({
    report: BASE_REPORT, destinationId: DESTINATION, idempotencyKey: digest(BASE_REPORT), approval
  });
  const changed = clone(BASE_REPORT);
  changed.overallStatus = "unknown";
  const otherKey = createHash("sha256").update("different report and destination operation").digest("hex");
  const replay = await host.publish({
    report: changed, destinationId: DESTINATION, idempotencyKey: otherKey,
    approval: approvalFor(changed, DESTINATION, { receiptId: approval.receiptId })
  });
  const destinationKey = createHash("sha256").update("different destination operation").digest("hex");
  const destinationReplay = await host.publish({
    report: BASE_REPORT, destinationId: OTHER_DESTINATION, idempotencyKey: destinationKey,
    approval: approvalFor(BASE_REPORT, OTHER_DESTINATION, { receiptId: approval.receiptId })
  });
  assert.deepEqual(first, { status: "failed", code: "PROVIDER_UNAVAILABLE" });
  assert.deepEqual(replay, { status: "failed", code: "CONSENT_EXPIRED" });
  assert.deepEqual(destinationReplay, { status: "failed", code: "CONSENT_EXPIRED" });
  assert.equal(attempts, 1);
});

test("CONTRACT REFERENCE / SIMULATED: non-HTTP URIs, UNC paths and named network endpoints are rejected before publication", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  const values = [
    "content://com.example.provider/private",
    "x:/private/resource",
    "x://hidden/endpoint",
    "file:/private/diagnostics.json",
    "javascript:alert(1)",
    "data:text/plain;base64,SGVsbG8=",
    "ftp://reports.example.com/private",
    "\\\\fileserver\\reports\\diagnostics.json",
    "api.example.com:443",
    "api.internal:443",
    "[2001:db8::1]:443"
  ];
  for (const displayName of values) {
    const report = clone(BASE_REPORT);
    report.plugins[0].displayName = displayName;
    const result = await host.publish({
      report,
      destinationId: DESTINATION,
      idempotencyKey: digest(report),
      approval: approvalFor(report)
    });
    assert.deepEqual(result, { status: "failed", code: "REPORT_REJECTED" }, displayName);
  }
  assert.equal(providerCalls.length, 0);
});

test("CONTRACT REFERENCE / SIMULATED: bare IP endpoints and hardware MAC addresses are rejected before publication", async () => {
  const providerCalls = [];
  const host = fakeHostPublisher({ provider: successProvider(providerCalls) });
  for (const displayName of ["Plugin endpoint 192.168.1.44", "Device adapter 02:1A:2B:3C:4D:5E"]) {
    const report = clone(BASE_REPORT);
    report.plugins[0].displayName = displayName;
    const result = await host.publish({
      report,
      destinationId: DESTINATION,
      idempotencyKey: digest(report),
      approval: approvalFor(report)
    });
    assert.deepEqual(result, { status: "failed", code: "REPORT_REJECTED" });
  }
  assert.equal(providerCalls.length, 0);
});
