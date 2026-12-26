# V0.7 — SDK Boundary Security and Compatibility Review

**Review date:** 2026-12-25
**Review branch:** `device-2/v0.7-host-integration-prep`
**V0.6 tested baseline:** `4918b54dc024c48250e81c5383cb6094b2c3faa4`
**Review scope:** Static review of the pinned Device 2 SDK declaration and implementation. This is not a host security certification or a substitute for executable host tests.
**Status:** DEVICE 2 REVIEW COMPLETE; HOST-DEPENDENT ITEMS UNVERIFIED.

## 1. Sources inspected

- `packages/sdk/src/index.d.ts`, current V0.7 blob `22ce909260bf59429ed153d5ebb10f879ddb2e72`
- `packages/sdk/src/index.js`, V0.7 source blob `bb02cf4fabb8dbc228ff7c1a742d6f5f48ea4613` (implementation commit `00e3059e2eddce4efc1ec3357e2f930478cb595e`)
- `packages/sdk/test/sdk.test.js`, V0.7 test blob `1b9315469ddf343c2ee122613e940299f7665d8a` (test commit `7b9d2963d89c5ef4e8072aede98cdf4eeeb26c3b`)
- `package.json`, blob `09d9f3100e28cde1e98883e494fe60148272b228`
- V0.6 handoff record and V0.7 host mapping/readiness records.

This follow-up re-read the current V0.7 declaration, implementation and tests. V0.6 remains the preserved regression baseline; it is not the current V0.7 SDK source. No Device 1 host implementation was available to inspect.

## 2. Confirmed Device 2-side controls

The current SDK implementation:

- Requires a transport object with `send` and `subscribe` functions.
- Uses protocol identifier `syntax.plugin/1` and validates response envelopes, request IDs and known lifecycle event shapes.
- Correlates responses to outstanding requests and ignores unknown/late response IDs while reporting a protocol violation.
- Limits outstanding requests to 16.
- Requires a locally recorded capability grant before the corresponding SDK method can send.
- Rejects pending requests on lifecycle stop, capability revocation and client disposal.
- Validates storage JSON values, nesting/member limits and a 16 KiB serialized-value limit.
- Validates method-specific result shapes and constrains panel, storage and diagnostics inputs.
- Converts errors to a fixed safe diagnostic representation through `toSafeDiagnostic`.

These are SDK-side defensive controls. They do not establish host authority, isolation, package trust or Android permission enforcement.

## 3. Findings and required resolution

| ID | Finding | Risk / implication | Device 1 evidence or joint decision required | Status |
|---|---|---|---|---|
| SEC-01 | `REQUEST_TIMEOUT` exists as an error code, but the SDK request path has no deadline timer, cancellation token or timeout delivery mechanism. | A request that is sent successfully but never answered can remain pending indefinitely and consume one of the 16 slots. | Decide whether the host or SDK owns deadlines; define timeout response/cancellation semantics, race handling and late-response behaviour. | OPEN — CONTRACT GAP |
| SEC-02 | SDK capability checks rely on grants received in `lifecycle.start` and later permission events. | A modified plugin can bypass SDK checks and send transport messages directly. | Host must independently authorize every privileged operation against host-owned grants and current session state. | HOST PROOF REQUIRED |
| SEC-03 | `sessionContext` is validated as an opaque string but is not interpreted or authenticated by the SDK. | The SDK cannot prove session identity or isolation from this field. | Document host-issued session binding, unforgeability, per-instance isolation and storage namespace derivation. Do not treat the opaque value as a credential without a separate security design. | HOST PROOF REQUIRED |
| SEC-04 | `subscribe(listener)` describes delivery to one plugin session, but the SDK cannot verify the transport's routing isolation. | Cross-plugin response/event delivery could corrupt session state or leak metadata. | Demonstrate per-instance transport routing and negative cross-session tests in the real host harness. | HOST PROOF REQUIRED |
| SEC-05 | The SDK validates response structure and method result shape, but host-side validation is outside this repository boundary. | Direct/malformed requests could bypass client-side validation if the host trusts the SDK. | Host must validate protocol, method, parameters, capability, quotas and result/error semantics independently. | HOST PROOF REQUIRED |
| SEC-06 | `send` may return void or a promise; promise rejection maps to `HOST_UNAVAILABLE`. There is no defined acknowledgement or delivery guarantee. | A successful send promise may mean queued rather than executed; retries could duplicate non-idempotent actions. | Define transport acceptance semantics, delivery guarantees, duplicate handling and idempotency policy. Do not add automatic retries without this decision. | HOST CONTRACT REQUIRED |
| SEC-07 | `dispose()` unsubscribes and rejects pending calls locally. | This does not prove that host-side work is cancelled or that the runtime is terminated. | Host stop/dispose ordering and privileged in-flight cancellation must be demonstrated independently. | HOST PROOF REQUIRED |
| SEC-08 | SDK limits pending requests and storage values, but no host message-size, rate, execution-time or total-storage quota is defined here. | SDK limits can be bypassed by direct transport messages or a hostile plugin. | Publish host-enforced limits and test enforcement at the host boundary. | HOST CONTRACT REQUIRED |
| SEC-09 | `toSafeDiagnostic` emits fixed messages, but host diagnostics collection and redaction are not implemented by this SDK. | No claim can be made about host log redaction, consent or data minimization. | Confirm host-owned report generation, explicit presentation/consent, redaction rules and that report contents are not returned to plugin code. | HOST PROOF REQUIRED |
| SEC-10 | `PluginTransport` is a proposed SDK boundary, not a confirmed Device 1 bridge. | Implementing an adapter now would bind to an unverified interface. | Device 1 supplies actual API symbols, entrypoint/bootstrap, serialization and teardown contract. | BLOCKED ON DEVICE 1 |

## 4. Compatibility decisions — do not silently change

1. Preserve protocol version `syntax.plugin/1`, request/response/event envelope shapes, capability identifiers, lifecycle names and pinned contract/fixture snapshots unless a separately reviewed compatibility decision authorizes a change.
2. Do not add guessed host bridge methods, Android service bindings, WebView bridges, IPC channels, runtime engines, installers or trust-store interfaces.
3. Do not infer that an SDK capability grant is a host authorization decision.
4. Do not infer that a `send` promise resolves only after host execution.
5. Do not add retries, request deadlines, cancellation messages or new error envelopes until ownership and wire semantics are agreed.
6. Do not claim a fake transport test is a host-backed test.
7. Do not use the V0.6 zero-placeholder signature archive for installation. It is explicitly non-installable.
8. Do not create, access, export or replace production signing keys; do not enroll publishers or publish packages without the approved trust/key-custody process.

## 5. Required Device 1 evidence bundle

Device 1 should provide exact immutable identifiers and source/test references for:

- Host repository branch and commit, plus host APK/build identity.
- Runtime engine/version, plugin module format, entrypoint and bootstrap/teardown sequence.
- Concrete bridge API and serialization boundary, including message-size limits.
- Session creation, binding, isolation and storage namespace ownership.
- Host-side capability authorization for every method, including direct forged requests.
- Lifecycle ordering and stop/revocation/shutdown/update/crash semantics.
- Request deadline, cancellation, duplicate, late-response and transport delivery rules.
- Host quotas for concurrency, rate, payload, storage and execution.
- Diagnostics consent, filtering, redaction, report ownership and data returned to plugin.
- Package admission, publisher trust, user consent and controlled test-install/removal path.
- Executable host-backed tests for positive and negative cases.

No credentials, private keys or secret values should be included in the evidence bundle.

## 6. Device 2 safe work remaining before host evidence

- Keep the V0.6 candidate immutable and use it as the regression baseline.
- Maintain a source-to-host evidence matrix; mark missing rows unverified rather than assuming behaviour.
- Prepare test vectors from the existing SDK envelope and method shapes, without claiming they exercise the real host.
- Once Device 1 evidence arrives, map each confirmed API symbol to the SDK boundary and implement only the smallest compatible adapter.
- Resolve SEC-01 (timeout ownership) through an explicit compatibility decision before changing the SDK or wire contract.

## 7. Acceptance status

- [x] SDK declaration and implementation statically reviewed.
- [x] Confirmed SDK-side controls documented.
- [x] Host-only security responsibilities separated from SDK checks.
- [x] Timeout and delivery-semantics contract gaps identified.
- [x] Signing, trust, install and publication boundaries preserved.
- [ ] Device 1 host source/API independently verified.
- [ ] Host security and isolation tests executed.
- [ ] Timeout/delivery semantics agreed.
- [ ] Adapter implemented against the confirmed API.
- [ ] Real host lifecycle acceptance completed.

**Conclusion:** This review completes a bounded, independent V0.7 security/compatibility preparation task. It does not complete V0.7 host integration or Goal 1.


## 8. Subscription setup exception redaction — 26 December 2026

A follow-up review found that the SDK constructor forwarded `transport.subscribe()` exception text inside a public `TypeError`. The message was not actually bounded or redacted, despite the earlier test name describing it as bounded. This could expose transport-owned private diagnostics or arbitrarily long content.

**Correction:** all subscription setup failures now surface the fixed `TypeError` message `transport subscription failed.` The regression test uses a long private-detail string and verifies that no source exception text or secret marker is exposed. The invalid unsubscribe-handle path uses the same fixed error.

- Implementation commit: `00e3059e2eddce4efc1ec3357e2f930478cb595e`.
- Regression-test commit: `7b9d2963d89c5ef4e8072aede98cdf4eeeb26c3b`.
- Exact full verification: [GitHub Actions run 52005013048](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52005013048) — SUCCESS.
- Full suite: **71 passed, 0 failed, 0 skipped**; updated redaction case `ok 30`; SDK type-check, handoff verification, contract/schema validation, hostile ZIP checks and package/starter smoke passed.
- The separate implementation-only commit's first run failed because the previous assertion still expected the old detailed message. The test commit updated that expectation and the complete workflow passed on the exact test commit.

**SEC-11 status: RESOLVED — DEVICE 2 SDK BOUNDARY.** This does not resolve host-side logging/redaction or establish host integration. Host-only acceptance items in this review remain open/unverified.


## 9. Health-summary calendar date validation — 26 December 2026

The SDK previously relied on `Date.parse()` after checking an ISO-shaped UTC timestamp. JavaScript accepts and normalizes some impossible calendar dates, so this was insufficient to reject malformed host response timestamps. The SDK now compares the parsed UTC date/time prefix back to the original prefix and rejects normalized values. The regression suite includes `2026-02-30T03:00:00Z`.

- Implementation: `ce1265e627b0af24acd883ba378bdb5182a5ab19`.
- Regression test: `731198b79b7640efdd1a680100ef810c5ed5abed`.
- Exact full CI: [52006922341](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52006922341) — SUCCESS; **71 passed, 0 failed, 0 skipped**.

**SDK response-validation gap closed.** This does not establish that a real host emits truthful timestamps, nor does it resolve any host-side security responsibility. The pinned protocol/schema and V0.6 baseline remain unchanged.
