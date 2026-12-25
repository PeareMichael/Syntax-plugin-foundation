# V0.7 — Conditional Host Adapter Mapping Worksheet

**Baseline branch:** `device-2/v0.7-host-integration-prep`
**V0.6 source baseline:** `4918b54dc024c48250e81c5383cb6094b2c3faa4`
**Status:** PREPARATION ONLY — no Device 1 API has been confirmed.
**Purpose:** Make the first integration review precise and reduce implementation time once Device 1 supplies its real host contract.

This worksheet describes the existing Device 2 SDK boundary and the evidence needed to map it to a real host. It does not define a new host API, approve a contract change or authorise implementation against a guessed interface.

## 1. Existing Device 2 public boundary

The current SDK declaration is in `packages/sdk/src/index.d.ts` (blob `8b7a493e09f75bbd321e1f3d525b476bf950a829`):

- `PluginTransport.send(message)` accepts a protocol request and may return void or a promise.
- `PluginTransport.subscribe(listener)` delivers protocol responses/lifecycle events and returns an unsubscribe function.
- Request envelope: `protocol`, `type=request`, `id`, `method`, `params`.
- Response envelope: `protocol`, `type=response`, `id`, `ok`, and exactly one of `result` or `error`.
- Lifecycle envelope: `protocol`, `type=event`, `event`, `params`.
- SDK methods cover panel presentation, health summary, private storage get/put/delete and diagnostics-report presentation.
- Lifecycle event names currently recognised: start, stop, permission changed, host state changed and update pending.

The implementation is in `packages/sdk/src/index.js` (current V0.7 blob `e3ad4c9601635bb26dc4ff28ec725cf1903018f6`; this is distinct from the preserved V0.6 source blob). The SDK enforces a maximum of 16 outstanding requests, request ID shape, response correlation, local capability gating, strict result shapes, lifecycle state and pending-request rejection on stop/revocation. These are SDK-side checks; the host must independently enforce its own authority and policy.

## 2. Host mapping worksheet

| Boundary | Existing SDK expectation | Device 1 evidence required | Mapping status |
|---|---|---|---|
| Runtime entry | SDK is imported and a client is created with a transport | Runtime engine/version, module format, entrypoint/bootstrap invocation and teardown contract | UNCONFIRMED |
| Transport creation | One transport object with send + subscribe | Actual host bridge object/API and session ownership | UNCONFIRMED |
| Serialization | Structured JS request/response/event objects | Exact serialization boundary, encoding, size limits and malformed-message behaviour | UNCONFIRMED |
| Session binding | Events/responses delivered to the subscribed client; start contains sessionContext | Host-issued session identity, isolation between plugins, anti-cross-session routing | UNCONFIRMED |
| Correlation | Response id matches outstanding request id | Host preserves request IDs, rejects duplicates/unknown methods, defines late/duplicate response behaviour | UNCONFIRMED |
| Deadlines | SDK exposes REQUEST_TIMEOUT error code but current transport contract does not define a timeout callback | Host request deadline, cancellation and timeout response semantics; whether host or SDK owns timer | UNCONFIRMED |
| Lifecycle start | Start event supplies hostApiVersion, pluginVersion, grantedCapabilities, sessionContext | Exact event ordering relative to entrypoint invocation and source of grants/session context | UNCONFIRMED |
| Lifecycle stop | Stop event has a constrained reason; SDK closes session and rejects pending calls | Host stop ordering, runtime termination, callback delivery guarantees and cleanup completion | UNCONFIRMED |
| Capability changes | Permission event names capabilityId/version/granted; SDK blocks locally and rejects pending calls on revocation | Host-side grant authority, revocation delivery guarantees and cancellation of privileged in-flight work | UNCONFIRMED |
| Panel | Request method `ui.panel.present`; accepted result returns panelId | Host UI request/result contract, supported fields, user interaction and failure semantics | UNCONFIRMED |
| Health | Request method `health.summary.read`; fixed summary schema | Host-produced schema version, subsystem availability and privacy boundary | UNCONFIRMED |
| Private storage | Methods get/put/delete; SDK limits JSON values and keys | Host-owned namespace isolation, persistence, quotas, atomicity and uninstall cleanup | UNCONFIRMED |
| Diagnostics | Request method `diagnostics.report.present`; result contains opaque reportId + accepted | Host report creation/presentation, consent, redaction and guarantee that report content is not returned to plugin | UNCONFIRMED |
| Resource limits | SDK caps pending requests at 16 and validates payload shapes | Host quotas, rate limits, message-size limits, execution budgets and overload errors | UNCONFIRMED |
| Host availability | SDK maps send failures to HOST_UNAVAILABLE | Host disconnected/restarting/degraded semantics and reconnect policy | UNCONFIRMED |
| Admission/install | Not part of SDK transport | Real package validation, trust decision, consent and install/uninstall path | UNCONFIRMED |

## 3. Contract and implementation questions to resolve

These questions must be answered from Device 1 source/API or an executable host test—not by assumption:

1. Does the host call the plugin entrypoint before or after delivering `lifecycle.start`?
2. Is each plugin instance assigned a unique host-controlled session and transport?
3. Can a plugin ever receive another plugin's response, event or storage namespace?
4. Who creates request deadlines, and how does a timeout reach the SDK?
5. What happens to pending calls during permission revocation, stop, host shutdown, update and crash?
6. Are response IDs preserved byte-for-byte across the bridge?
7. What are the actual maximum message size, request concurrency, rate and execution limits?
8. Does the host validate the pinned contract independently on every privileged request?
9. How does the host ensure diagnostics content remains host-owned and filtered?
10. What is the executable test route for admission, start, interaction, diagnostics, stop and removal?

## 4. Required integration tests once the host harness exists

Do not create fake-host tests and label them host-backed. Once Device 1 provides a real host harness, cover at minimum:

- Correct session start and one-session-only transport binding.
- Request/response correlation under concurrent and out-of-order responses.
- Unknown, duplicate, malformed, late and cross-session responses.
- Host-enforced denial when a capability is absent, including direct forged requests that bypass SDK checks.
- Permission revocation while a privileged request is pending.
- Stop/shutdown/update/crash cleanup and rejection of subsequent requests.
- Timeout, cancellation, host disconnect and recovery semantics.
- Host-side payload, concurrency, storage and execution quota enforcement.
- Panel/health/storage/diagnostics contract conformance.
- Package admission and explicit user-consent path.
- Actual install → start → interact → diagnostics → stop → remove, with package digest and host build recorded.

## 5. Implementation decision rule

After Device 1 supplies evidence:

1. Pin the exact Device 1 branch and commit.
2. Map each row above to a source path, API symbol and executable test.
3. Mark any unresolved row BLOCKED; do not fill gaps with assumptions.
4. Compare the actual host envelope with the pinned contract and record any mismatch.
5. Request compatibility review before changing public SDK behaviour or the immutable contract snapshot.
6. Implement only the smallest adapter needed to bridge confirmed interfaces.
7. Run existing V0.6 verification and new host-backed tests on the exact resulting commit.

**No adapter is implemented by this worksheet.** No host API, installer, trust model, runtime or capability UI is invented or approved here.


## 6. Type-level response envelope hardening — 25 December 2026

A host-independent review found that the public TypeScript `PluginResponse` interface used `ok: boolean` with optional `result` and `error` fields. That declaration allowed contradictory states (success plus error, or failure plus result) even though the runtime response validator accepts exactly one matching branch. The declaration is now a discriminated union (`ok: true` requires `result`; `ok: false` requires `error`) and the SDK type-consumer fixture contains positive and negative compile-time cases. This does not change the runtime wire contract or define a Device 1 host API.

- Declaration commit: `5286d032d5125b267328310e9f75cdae20c83b35`
- Type-consumer fixture commits: `bbb20cf25f982e5bbf49f063f254d1bb5c129a0d`, then diagnostic-directive alignment `8e7cfed51023790eb8f497158cf6458e5ef70bc2`
- CI for the exact latest fixture commit is pending; do not count the type-level cases as verified until a run checks the latest branch head.
