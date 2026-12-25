# Device 2 → Device 1 Host Integration Handoff

**Status:** Prepared; host integration is blocked pending Device 1 implementation/review.  
**Device 2 repository:** `PeareMichael/Syntax-plugin-foundation`  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`  
**Contract:** `syntax.plugin-host 0.2.0-draft`; protocol `syntax.plugin/1`; package `syntax-plugin-zip/1`; host API `1.1.0`.  
**Fixture set:** `syntax.plugin-contract 0.2.0-draft`; blob `6cd090451842b570551f11acedbfa0e1605712de`.

## 1. Current state

Device 2 has:
- A dependency-free JavaScript SDK client and TypeScript declarations.
- A Device 2 proposed transport abstraction: `send(message)` plus `subscribe(listener)`.
- A generic `org.example.*` Foundation Demo template exercising panel, health-summary and private-storage methods.
- Fake-transport tests that exercise lifecycle start/stop, capability denial, request/response correlation, storage cleanup and host-rendered panel results.
- Local manifest validation, deterministic ZIP creation, package inspection and machine-readable compatibility/provenance reporting.

This is plugin-side code and local test evidence only. The fake transport is not the Android host, and no plugin entrypoint/bootstrap has been confirmed by Device 1.

## 2. Explicit blocker

**BLOCKED — Device 1 dependency**

The latest reviewed Device 1 Goal -1 branch is `PeareMichael/Syntax@bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`; the reviewed Goal -0.5 readiness branch is `PeareMichael/Syntax@87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.

The current Device 1 plugin contract audit records no production host runtime, broker, installer, trust store or end-to-end test-install path. The reference-plugin architecture also gates canonical reference plugins on host/runtime, trust and package-admission readiness.

Therefore the following real-host tests are **BLOCKED**, not simulated or passed:
- import/install a versioned package through SYNTAX;
- host admission and explicit install confirmation;
- launch the plugin in the host-controlled runtime;
- real bridge request/response and lifecycle delivery;
- inspect host-generated diagnostics;
- stop and remove the plugin through host controls.

The current Device 2 package contains a 64-byte zero placeholder, not a signature, and is explicitly non-installable. Do not try to install it.

## 3. Device 1 decisions/details needed for integration

Device 1 owns these details. Device 2 will not invent them.

### A. Plugin entrypoint and runtime bootstrap
- Exact module format and supported JavaScript language/runtime version.
- Exact manifest entrypoint invocation contract (export name, arguments and return/cleanup semantics).
- Whether lifecycle start is delivered before module entrypoint invocation or through a registered callback.
- How stop, restart, crash, update and uninstall dispose plugin execution.
- Runtime identity/version and Android/device proof for the selected engine.

### B. Host transport and protocol adapter
Device 2 currently proposes a small injected interface in `packages/sdk/src/index.d.ts`:
- `send(message)` sends one contract-shaped plugin request to the host.
- `subscribe(listener)` receives structured protocol responses and lifecycle events for one plugin session.

Device 1 should either:
1. confirm this maps to the actual host bridge; or
2. provide the exact host-owned bridge API and a mapping to the contract envelopes.

Please confirm:
- structured message serialization and parsing boundary;
- request ID, correlation and session-binding rules;
- maximum outstanding requests and host-side deadlines;
- response delivery, timeout, cancellation and late-response behaviour;
- lifecycle event delivery/order and payloads;
- whether a new transport instance is created for each plugin session.

The SDK's local checks are not a security boundary. The host must independently validate schemas, session, current grants, deadlines, quotas and outputs on every privileged request.

### C. Capability and UI integration
- How the host provides granted capability IDs/versions at start.
- Exact revocation event mapping and whether pending requests are cancelled/rejected by the host.
- Exact panel request/result mapping and supported presentation fields.
- Exact health-summary response mapping.
- Exact private-storage namespace/key/value and quota enforcement behaviour.
- Confirmation that diagnostics presentation returns only opaque report ID and accepted status, never report contents.

### D. Test-install and lifecycle route
Provide the approved test path and procedure for:
1. selecting/transferring a package;
2. host-side package revalidation;
3. displaying identity/version/capability requests;
4. explicit test installation consent;
5. start and status observation;
6. simple interaction and diagnostics;
7. stop;
8. remove/uninstall;
9. confirming private test data cleanup and no stale runtime state.

Also identify the exact host branch/commit, APK/build identifier, Android API level, runtime provider/version and test device/emulator configuration. Any gated APK build or Android/device installation still requires the user's explicit approval.

## 4. Device 2 compatibility boundary

The current SDK transport is a proposal, not an accepted host API. No change is requested to the immutable contract snapshot. If a mismatch is found:
- record the exact contract field/schema/fixture and Device 1 owner;
- propose the smallest contract clarification to Device 1;
- wait for explicit compatibility review and a new immutable pin;
- do not patch copied schemas or fixtures locally.

Canonical Universal Diagnostics and Plugin Sandbox Self-Test IDs are not implemented by this generic example. They remain gated by Device 1's host/runtime, trust and package-admission decisions.

## 5. Real-host acceptance record (complete only after Device 1 path exists)

| Step | Required evidence | Status |
|---|---|---|
| Exact package and digest selected | Package SHA-256 and immutable version | BLOCKED |
| Host admission | Host commit/build and admission result | BLOCKED |
| User confirmation | Host UI/test record | BLOCKED |
| Plugin start | Runtime version and lifecycle evidence | BLOCKED |
| Interaction | Panel/health/storage results from actual host | BLOCKED |
| Diagnostics | Redacted host-generated report/log reference | BLOCKED |
| Stop | Host lifecycle stop evidence | BLOCKED |
| Remove | Host uninstall/removal evidence and cleanup result | BLOCKED |

Do not convert any row to PASS based on fake transport, unit tests, local package inspection or a CI simulator.

## 6. Next action

Device 2 continues independent SDK, generic example, compatibility-report and local test work. Device 1 can use this handoff to provide the concrete host bridge and test-install path when its consolidation/runtime gates are ready.


## 7. Latest Device 1 repository recheck — 25 December 2026

The current Device 1 branch inventory was rechecked after Device 2's five-cycle work:
- `goal-minus-1/project-consolidation`: `bb657c1219cb5320c99e0e2fd8f8c3d1303d7971`.
- `goal-minus-0.5/engineering-readiness`: `87c6fd64bc4cfbcb168b0616bf24bee1ad9c624e`.
- `contract/diagnostics-report-v1`: `dd4ce2fcf0653f252877c851a413a2057de51377`.
- `main`: `56492efe1e150f915cd202d71f76d6836ec3c99b`.

The diagnostics contract branch still labels `syntax.plugin-host 0.2.0-draft` as draft and the runtime as `proposed-unverified`. Main still contains the older `0.1.0-draft` contract. The Goal -1 audit at `docs/GOAL_MINUS_1_PLUGIN_CONTRACT_AUDIT_2026-12-25.md` explicitly classifies the work as a draft contract/reference harness and states there is no production plugin host/runtime, broker, installer, updater or end-to-end test-install path. Its latest reconciled reference-validation run [51701715893](https://github.com/PeareMichael/Syntax/actions/runs/51701715893) does not prove production runtime or Android host behaviour.

No newer Device 1 branch supplies the missing concrete entrypoint, transport bridge, plugin installer or host lifecycle test path. The blocker remains current. Device 2's local handoff verifier intentionally does not query remote Device 1 state; this section records the separate repository recheck.
