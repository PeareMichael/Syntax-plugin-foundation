# Device 2 continuation — SYNTAX Universal Diagnostics test candidate

**Owner instruction:** The user explicitly asked Device 2 to resume plugin-side work so the plugin can be prepared for testing. This supersedes the earlier complete pause only for the independent Device 2 work described here. It does **not** unblock host-specific integration or authorize installation, signing, publisher enrolment, publication, deployment or merge.

**Prepared:** 25 December 2026  
**Repository:** `PeareMichael/Syntax-plugin-foundation`  
**Working branch:** `device-2/diagnostics-test-prep`  
**Parent checkpoint:** `device-2/v0.7-host-recheck-2026-12-25` @ `c3cd6bbc3cb116d8b7a065fe43bb138aa088115c`  
**Contract pin:** `PeareMichael/Syntax@293baa3555d3292b93427fbc203b01d3415c805f`  
**Contract:** `syntax.plugin-host 0.2.0-draft`; protocol `syntax.plugin/1`; package `syntax-plugin-zip/1`; host API `1.1.0`  
**Fixture blob:** `6cd090451842b570551f11acedbfa0e1605712de`

## 1. What is already complete — do not redo

Device 2 V0.6 local framework closeout is complete:
- Source commit: `c15180040f932e2a6a00ef3ed3b2894c73c16fe4`.
- Verification run: [51717367100](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/51717367100).
- `npm run verify:goal1`: PASS.
- SDK/CLI/package/example/handoff tests: 59 passed, 0 failed.
- Strict TypeScript consumer, deterministic packaging, starter smoke and compatibility-report smoke: PASS.
- Five local improve-and-test cycles have their own closeout/recommendation records.

Do not repeat those cycles or rebuild the V0.6 framework without a specific regression or evidence-backed reason. Goal 1 is still incomplete because real SYNTAX host lifecycle acceptance is blocked.

## 2. Device 1's latest reviewed boundary

Device 1's response is recorded in:
`PeareMichael/Syntax/docs/coordination/DEVICE_2_V0_7_HOST_HANDOFF_RESPONSE.md`
(reviewed Device 1 commit `68b6300390ca2c2609f0e2f574e98b6116c6519d`).

It confirms:
- No production plugin runtime/engine, plugin entrypoint/bootstrap, host bridge, session broker, host capability enforcement/revocation, plugin UI/health/storage APIs, package admission/installer, publisher trust store or host-backed integration harness is implemented/evidenced in the reviewed host branch.
- V0.7 host adapter and real-host integration remain BLOCKED.
- Device 2 may continue independent SDK/package-tool maintenance, generic example improvements, conformance/regression tests, documentation, compatibility mapping and conditional adapter/test design.
- The proposed `send(message)` / `subscribe(listener)` transport is not an accepted host API. Do not implement against it as if it were real.

The separate SYNTAX browser APK self-updater is not a plugin package installer or plugin trust store.

## 3. Authorized Device 2 task

Prepare a **SYNTAX Universal Diagnostics plugin test candidate** as plugin-side source and a local/test-only package, using only the pinned draft contract and the SDK already in this repository.

This is a new plugin-side deliverable. Keep it separate from the already completed generic Foundation Demo and separate from the EXTENZA Admin Diagnostics repository. Do not copy EXTENZA IDs, publisher identity, runtime globals, capabilities, source or signing material.

### 3.1 Minimal product behaviour

Implement one focused, user-initiated diagnostics entry point that calls only the contract-defined:
- Capability: `diagnostics.report.present` v1.
- Method: `diagnostics.report.present`.
- Request detail level: `overview` or `detailed`.

The host contract says the host generates and renders its own privacy-filtered native report. The plugin receives only an opaque `reportId` and `presentation: "accepted"`; report contents must never be returned to plugin code.

Do not add speculative host checks or invent browser internals. Do not request `health.summary.read`, `storage.private` or `ui.panel.present` unless a separately justified, contract-backed requirement is documented and reviewed. The smallest first candidate should need only `diagnostics.report.present`.

### 3.2 Source and identity

- Add a separate plugin project/template under a clear path such as `plugins/universal-diagnostics/` (choose the repository's existing authoring conventions after inspecting them).
- Provide a manifest, source entry function, README and local tests.
- Use a clearly development-only `org.example.*` plugin/publisher identity if the draft schema requires values. Label both as placeholders, not enrolled or trusted identities. Do not claim production publisher ownership.
- Expose a dependency-injected function such as `runUniversalDiagnostics(client, options)`; do not invent a host entrypoint/bootstrap or claim the proposed transport is implemented.
- Validate the returned response shape and map failures to the SDK's fixed safe diagnostic codes/messages. Never display arbitrary host text or stack traces.
- Keep execution foreground/user-triggered and bounded. No background polling, telemetry, auto-repair, network, filesystem, page DOM, browsing history, cookies, credentials or private-session access.

### 3.3 Required plugin-side tests

Use a fake transport strictly as a local test double. Cover at least:
1. Explicit invocation sends exactly one diagnostics report request.
2. Default detail level and valid overview/detailed selection.
3. Only the declared capability/method is used.
4. Successful response exposes only opaque report ID and accepted status.
5. Permission denied is surfaced as denied/unavailable, never pass.
6. Revoked/closed session and timeout are handled safely.
7. Malformed response, unknown error code and arbitrary thrown value are safely rejected/mapped.
8. No report body, private data, raw error, stack trace or secret is exposed.
9. No automatic retry, polling, repair or second report request occurs.
10. Existing SDK, package, fixture and Foundation Demo regression tests remain green.

Tests using fake transport must be labelled **SIMULATED / LOCAL ONLY**. They do not establish Android host behaviour.

### 3.4 Package and evidence

- Run focused tests first, then `npm run verify:goal1` once after the batch of changes.
- Validate the manifest against the exact immutable snapshot.
- Create and inspect a deterministic test-only package using the existing package tool.
- If the only available signature mode is the existing 64-byte zero placeholder, mark it `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, `publisherTrust=NOT_EVALUATED`, `hostInstallable=false`. Never attempt to install it.
- Record package SHA-256, source commit, contract pin, fixture blob, workflow URL and all pass/fail/skipped/blocked results.
- Update the compatibility matrix and add a diagnostics-plugin closeout note.
- Do not rerun old V0.6 evidence unless the changed source invalidates it.

## 4. What remains blocked on Device 1

These are not Device 2 coding tasks until Device 1 supplies actual implementation evidence:
- Android runtime/provider and supported version/build.
- Real plugin entrypoint/bootstrap and teardown.
- Concrete host bridge and session/correlation rules.
- Host-side package admission, publisher trust and explicit test-install route.
- Host-enforced grant/denial/revocation and lifecycle.
- Host-backed diagnostics presentation and privacy filtering.
- Real install → start → interact → diagnose → stop → remove evidence.

Keep every real-host acceptance row **BLOCKED — Device 1 dependency**. Do not mark it passed using fake transport, local tests, package inspection or CI simulation.

## 5. Required next handoff to Device 1

When the local diagnostics candidate is complete, supply:
- Device 2 branch and exact commit.
- Plugin ID/version and declared capability list (with placeholder identity warning).
- Test-only package name and SHA-256.
- Local test and workflow evidence.
- Exact contract/fixture pins.
- A concise list of host API facts still required before any adapter or real installation.
- Explicit statement that the artifact is not signed, trusted or host-installable.

## 6. Approval boundaries

This work order authorizes routine source, test, documentation and local test-package preparation on this Device 2 task branch only.

It does **not** authorize:
- edits to the immutable contract snapshot or Device 1-owned source;
- host adapter implementation against an unconfirmed transport;
- key generation/use, signing or publisher enrolment;
- Android APK build/installation or plugin installation on any device;
- public package/release publication, deployment, spending or destructive actions;
- merging this branch or a PR.

If the user later explicitly authorizes a gated action, record the exact scope before proceeding.

## 7. Definition of “ready for testing”

There are two distinct gates:

**Device 2 plugin-side candidate ready:** source, manifest, local/fake-transport tests, deterministic test-only package and provenance report are complete and verified.

**SYNTAX host test ready:** only after Device 1 supplies the actual runtime, bridge, package admission/trust path and executable host test route. Until then, the plugin-side candidate is prepared for local testing and future host integration, but it is not installable in SYNTAX.

Do not collapse these two gates into one status.


## 8. Superseding Device 1 evidence note — 27 December 2026

Section 2 above records the earlier Device 1 handoff review and remains historically accurate for the branch/commit it reviewed. A fresh re-audit now finds a separate Device 1 runtime candidate at `work/diagnostics-host-runtime-v0.1` (`4bd2414f9b4e90d4ccfb4d9887c8e91ce3c19edf`) with a JavaScriptSandbox/MessagePort broker pinned to Host API 1.0.0. This candidate is not yet shown integrated into the newer PMS permission gate and its inspected method allowlist does not include `diagnostics.report.present`.

Device 1 PR #24 adds lifecycle/permission metadata gating but explicitly leaves runtime-session termination and in-flight broker revocation enforcement unproven. The separate `contract/diagnostics-report-v1` branch defines the matching 0.2.0/API 1.1.0 Diagnostics proposal but remains draft.

Therefore the original work-order boundary remains unchanged: continue independent Device 2 source/tests/docs and compatibility mapping only; no adapter against an unconfirmed bridge, no host integration claim, and no weakening/downgrading of the pinned candidate. See the updated `docs/COMPATIBILITY_MATRIX.md` and `docs/V0_7_HOST_INTEGRATION_READINESS.md` for exact refs and Gate B disposition.


## 9. Superseding Device 1 runtime and contract recheck — 27 December 2026

The earlier Device 1 runtime note above is historical and is superseded by the newer PR #27 candidate. Exact branch/head: `device-1/personal-pms-browser-updater-followup-2026-12-27` / `1e3e5adffa6072162772dd98fc839c2554fc492c`. PR #27 remains open/draft/unmerged.

The current branch contains a production-path runtime composition root, AndroidX JavaScriptSandbox adapter, bounded broker/host-handler registry, one-shot explicit Run approval, current trust/grant checks, generation-fenced startup and stop/revoke hooks. Its source/CI work is materially advanced; nevertheless the host contract remains `0.1.0-draft` / API `1.0.0`, and the broker/capability catalogue omit `diagnostics.report.present@1`. Device 2 remains pinned to `0.2.0-draft` / API `1.1.0`. PR #20 remains a draft contract proposal, not owner acceptance. No device/emulator acceptance or actual plugin lifecycle test is evidenced.

Therefore continue independent Device 2 hardening only. No speculative adapter, contract downgrade, capability substitution, package-profile relaxation or joint integration is authorized.

## 10. Latest Device 2 security hardening — CI #324

- Exact source/test head: `d219891493b09ff9068f0d19a05aff126292ba55`.
- Exact-head CI #324 / run `52189348526`: SUCCESS; 158 passed, 0 failed, 0 skipped; complete Goal 1 checks passed.
- Hardened hostile property access on the Diagnostics options and injected client boundaries; added Proxy/getter regressions for fixed safe errors and secret non-disclosure.
- Latest Diagnostics package SHA-256: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; provenance record updated to the exact source/test commit and run.
- Test package remains placeholder-signed, publisher trust not evaluated, host test blocked and not host-installable.


## 11. Final local Gate B preparation and SDK queue hardening — 27 December 2026

- Exact source/test head `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`; exact-head CI #328 / run `52190239832`: SUCCESS, 159 passed, 0 failed, 0 skipped; full Goal 1 checks passed.
- Bounded SDK inbound re-entrant queue to 64 messages. Overflow is fail-closed: session inactive/ended, pending requests rejected with `RESOURCE_LIMIT`, grants and listeners cleared, transport detached. Regression covers 80-message re-entrant flood and no reactivation.
- Local Device 2 Gate B preparation is complete. The five original cycles are reconciled; security/compatibility audit, handoff and provenance are current.
- Host-side acceptance is still blocked: Device 1 PR #27 remains draft on API 1.0.0 and lacks `diagnostics.report.present@1`; no accepted common API/package profile or real-device lifecycle test is evidenced. Do not start joint integration, downgrade API or weaken package rules.
- PR #4 remains open/draft/unmerged. Test package remains placeholder-signed, publisher trust not evaluated and hostInstallable false.
