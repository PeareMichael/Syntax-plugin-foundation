# V0.7 — Host Integration Readiness Recommendations

**Baseline:** V0.6 candidate, source commit `4918b54dc024c48250e81c5383cb6094b2c3faa4`.
**Development branch:** `device-2/v0.7-host-integration-prep`.
**Status:** PLANNED — implementation is gated on fresh Device 1 host evidence.
**Purpose:** Move from a locally verified plugin foundation to a real SYNTAX host integration without inventing host APIs or weakening approval boundaries.

## 1. V0.6 baseline assessment

V0.6 completed the five planned local improve-and-test cycles. The local SDK, package tooling, example, verification and handoff evidence are recorded as passing. Goal 1 is still incomplete because the real host install/lifecycle acceptance gate has not passed. The generic sample archive is explicitly non-installable: its signature entry is a 64-byte zero placeholder and publisher trust is not evaluated.

## 2. Ranked V0.7 recommendations

| Rank | ID | Recommendation | Why it matters | Owner / dependency | Decision |
|---:|---|---|---|---|---|
| 1 | V07-R1 | Reconcile Device 1's current host implementation and freeze the exact accepted entrypoint, runtime and bridge mapping in a versioned integration note. | Prevents Device 2 from coding against stale or imagined interfaces. | Joint; Device 1 must supply current branch/commit and concrete API. | **Do first; BLOCKED on Device 1 evidence.** |
| 2 | V07-R2 | Implement the smallest SDK transport/lifecycle adapter against the confirmed host API, preserving the existing public SDK surface where possible. | Connects the already-tested SDK to the real host without changing ownership. | Device 2; depends on V07-R1 and compatibility review. | **Approved in principle; do only after API confirmation.** |
| 3 | V07-R3 | Add host-backed integration tests for session binding, request/response correlation, lifecycle ordering, capability denial/revocation, timeouts and cleanup. | Fake transport tests cannot prove host behaviour. | Joint; requires Device 1 test bridge or host harness. | **Blocked on Device 1 test path.** |
| 4 | V07-R4 | Complete the real test-install lifecycle with a properly trusted test package: admission, explicit consent, start, interaction, diagnostics, stop and removal. | This is the outstanding Goal 1 acceptance criterion. | Device 1 host; Device 2 package support; user approval for gated build/install/signing actions. | **Critical; blocked on host and approvals.** |
| 5 | V07-R5 | Implement canonical Universal Diagnostics and Plugin Sandbox Self-Test examples against confirmed host APIs. | Converts the generic demo into useful SYNTAX reference plugins. | Joint; requires host diagnostics, panel and sandbox contracts. | **Defer until V07-R1 to R4 pass.** |
| 6 | V07-R6 | Add production signing/publisher trust/release workflow only when the trust model and key custody are explicitly approved. | A placeholder signature cannot be used for installation. | Device 1 + user approval; security-sensitive. | **Not authorised; approval required.** |

## 3. V0.7 execution sequence and gates

1. Recheck Device 1's latest repository state and obtain exact host branch/commit, runtime, entrypoint, bridge, capability/lifecycle mapping and test-install route.
2. Record unresolved mismatches against the immutable contract. Do not edit copied contract/schema/fixture files independently.
3. Obtain compatibility review for any proposed contract clarification or public SDK change.
4. Implement the smallest host adapter on this branch, with tests tied to the confirmed host API.
5. Run all existing V0.6 local verification plus new host-backed tests.
6. Only after explicit approval, use the approved test-signing/trust and host installation process.
7. Record actual host install/start/interact/diagnose/stop/remove evidence and update Goal 1 status only if every required step passes.

## 4. What may be done while Device 1 is unfinished

- Preserve V0.6 and this V0.7 plan.
- Review newly supplied Device 1 evidence and map it to the existing contract.
- Prepare questions and a compatibility-difference report.
- Improve documentation that does not prescribe or simulate host behaviour.

Do not invent a runtime, entrypoint, bridge, installer, trust store, capability grant UI or host lifecycle. Do not label fake-transport tests as host integration. Do not generate a supposedly installable placeholder package.

## 5. Acceptance criteria

- [ ] Device 1 current branch and exact commit independently rechecked.
- [ ] Host runtime, entrypoint and bridge API confirmed by Device 1.
- [ ] Capability and lifecycle mappings documented.
- [ ] Contract compatibility reviewed; immutable snapshot preserved unless formally revised.
- [ ] SDK adapter implemented against confirmed host API.
- [ ] Host-backed integration tests pass.
- [ ] Properly trusted test package accepted through the real host.
- [ ] Actual install, start, interaction, diagnostics, stop and removal all pass.
- [ ] Exact source commits, CI runs, package digest and host build/device evidence recorded.

**V0.7 status:** PLANNED / BLOCKED ON DEVICE 1 HOST EVIDENCE. This plan does not mark Goal 1 complete, authorise signing, or authorise a release or installation.

## 6. Fresh Device 1 re-audit and Gate B preparation — 27 December 2026

This section supersedes the older host-state summary above where it described Device 1 as having no runtime implementation at all. A separate runtime/broker candidate now exists, but it is not yet a compatible, integrated or device-accepted host.

### Freshly observed Device 1 work

- PR #20 `device-1/plugin-contract-reconciliation-2026-12-26` remains open/draft. It records 0.1.0-draft/API 1.0.0 versus 0.2.0-draft/API 1.1.0 and does not record owner acceptance.
- PR #24 `device-1/lifecycle-permission-gate-2026-12-27` at `8c30d0d009ccd1d805e08495a50949de4caf5bf7` has reported passing JVM and contract CI, including 233 JVM tests. It adds fail-closed permission metadata transitions and serialized Allow/Deny/Revoke. Its own remaining-gaps section says runtime-session termination and in-flight broker revocation enforcement are not yet proven.
- Separate runtime candidate `work/diagnostics-host-runtime-v0.1` at `4bd2414f9b4e90d4ccfb4d9887c8e91ce3c19edf` contains a JavaScriptSandbox/MessagePort broker on the 0.1.0/API 1.0.0 contract. It has no proven integration with PR #24's newer permission gate or the PMS app composition root.
- The inspected runtime broker method allowlist does not include `diagnostics.report.present`.
- Device 1's `contract/diagnostics-report-v1` branch has a 0.2.0/API 1.1.0 draft Diagnostics specification, but that is not an implemented or accepted host provider.
- Package-profile mismatch remains: Device 2's 61-payload / 25 MiB / no-data-descriptor candidate versus Device 1's 200-payload / 50 MiB / descriptors-permitted baseline.

### Gate B checklist — Device 2 plugin readiness

| Gate B evidence | Status | Notes |
|---|---|---|
| Universal plugin foundation, SDK and CLI | PASS — local evidence complete | Preserve existing V0.6 and five-cycle records. |
| Minimal ordinary plugin | PASS — local/CI complete | Exact-head CI #320 passed; test-only placeholder package only. |
| Diagnostics plugin source and least-privilege manifest | PASS — local/CI complete | Only `diagnostics.report.present@1`; no report body returned to plugin. |
| Diagnostics safe errors, denial, revocation and one-request behaviour | PASS — local/CI complete | Fake transport explicitly labelled SIMULATED / LOCAL ONLY. |
| Fresh-client-per-launch regression | PASS — CI #321 | Proves SDK-client-scoped allowance in Device 2 tests only; host lifecycle mapping remains unproven. |
| Package tooling, hostile ZIP and reproducibility | PASS — local/CI complete | Draft profile only; package remains not installable. |
| Compatibility matrix and evidence handoff | UPDATED | Includes current Device 1 branches, exact refs and unresolved deltas. |
| Common accepted contract and package profile | BLOCKED | Explicit owner decision and immutable pin required. |
| Confirmed host entrypoint/bridge/SDK client lifecycle | BLOCKED | No accepted mapping supplied. |
| Diagnostics host method/provider and native report UI | BLOCKED | Device 1 runtime broker lacks method. |
| Runtime-enforced permission revocation and in-flight cancellation | BLOCKED | PR #24 metadata gate alone is insufficient. |
| Host trust/admission/consent and controlled test-install route | BLOCKED | Placeholder package cannot be installed. |
| Real install → start → interact → diagnose → stop → remove | BLOCKED | Requires Device 1 host implementation and separately authorised owner/device acceptance. |

### Gate B disposition

**Device 2 local/plugin-side qualification: COMPLETE for the current candidate.**  
**Device 2 Gate B / matched readiness: NOT READY.**  
**SM-02 joint integration: HOLD.**

Do not implement the V0.7 adapter until Device 1 supplies the accepted contract and concrete runtime entrypoint/bridge/session lifecycle. Do not use the older 1.0.0 broker as a substitute for the 1.1.0 Diagnostics contract, downgrade the plugin API range, weaken the package profile or infer owner approval from CI.

### Exact Device 2 evidence carried forward

- Latest source/test commit: `7e6841d746e90f857027e0b01edc74442f3bec0d`.
- Exact-head CI #321 [52188625690](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52188625690): SUCCESS.
- Documentation and compatibility audit are maintained on the current Device 2 working branch; source/test and documentation-only commits are tracked separately.
- PR #4 remains open/draft/unmerged. No signing, trust enrolment, package installation, merge, release, publication or deployment occurred.


## Superseding Device 1 recheck — 27 December 2026

Device 1 PR #27 now contains a materially advanced PMS runtime candidate: production composition root, AndroidX JavaScriptSandbox adapter, broker/handler registry, trust/grant checks, one-shot explicit Run approval, startup fencing and stop/revoke lifecycle hooks. Exact PR head is `1e3e5adffa6072162772dd98fc839c2554fc492c`; PR remains open, draft and unmerged.

This improves source-level host readiness, but does not close the Device 2 compatibility gate:
- Host descriptor/catalogue remain `0.1.0-draft` / API `1.0.0`.
- Broker allowlist and capability catalogue still omit `diagnostics.report.present@1`.
- Device 2 candidate remains `0.2.0-draft` / API `1.1.0` and requires that Diagnostics capability.
- Contract PR #20 remains draft; no accepted common production contract or package profile was found.
- Device 1 CI is source/JVM evidence; instrumentation sources compile, but there is no emulator/physical-device acceptance. Signed validation APK creation is not device installation or plugin execution.

**Gate checklist update**
- Device 1 source runtime composition/broker/lifecycle candidate: SOURCE/CI EVIDENCE PRESENT; host acceptance remains open.
- Common accepted contract and package profile: BLOCKED.
- Diagnostics host method/provider, report validation/storage and native report UI: BLOCKED.
- Controlled host test-install route and actual install/start/interact/diagnose/stop/remove: BLOCKED.
- Device 2 local qualification: PASS at exact head `a4bfee2bcfe066044bf9c8fb91fa9dfd037ce058`, CI #322 / run `52189020932`; 157 tests passed, zero failed/skipped, full Goal 1 checks passed.
- Five original improve/test cycles: VERIFIED COMPLETE locally; see `docs/DEVICE_2_FIVE_CYCLE_EVIDENCE_RECONCILIATION_2026-12-27.md`.

**Disposition:** Device 2 Gate B remains NOT READY; SM-02 joint integration remains HOLD. No contract downgrade, speculative adapter, package-profile relaxation, merge, signing, installation, trust enrolment, publication or release.


## Latest Device 2 security qualification — CI #324

- Source/test head `d219891493b09ff9068f0d19a05aff126292ba55`; CI #324 / `52189348526`: SUCCESS — **158 passed, 0 failed, 0 skipped**, plus Python/Diagnostics/Ajv/hostile ZIP/Commons Compress/deferred package checks and complete Goal 1 smoke.
- New hardening closes hostile property-getter escapes on the Diagnostics options and injected client boundaries; fixed safe error mapping is tested.
- Latest Diagnostics test package digest: `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; provenance is updated to the exact head/run.
- This is plugin-side simulation and package qualification only; Device 1 still lacks the matching Diagnostics method/capability and accepted common contract. Gate B remains NOT READY; SM-02 remains HOLD.


## Final Device 2 local Gate B preparation checkpoint — CI #328

- Source/test head `5c6ed813f8ec757c171920abe4efe6455d2ea5d6`; exact-head CI #328 / `52190239832`: **SUCCESS — 159 passed, 0 failed, 0 skipped**; full Goal 1 checks passed.
- Added bounded SDK re-entrant inbound-message queue (64). Overflow now fails closed, rejects pending work, clears grants/listeners and detaches transport. Regression verifies 80-message flood and no reactivation.
- Five original local cycles are reconciled and verified in `docs/DEVICE_2_FIVE_CYCLE_EVIDENCE_RECONCILIATION_2026-12-27.md`.
- Current Diagnostics artifact digest `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`; provenance pins exact source/test head and CI run.

**Device 2 local Gate B preparation: COMPLETE.** All plugin-side source, tests, packaging checks, security regressions, cycle evidence, compatibility matrix and handoff artifacts are prepared and CI-verified.

**Matched host Gate B acceptance: OPEN / BLOCKED.** Device 1 must still supply an accepted common API/package contract, `diagnostics.report.present@1` broker/provider/native report path, device-executed runtime lifecycle/revocation proof, and controlled install/run/diagnose/stop/remove evidence. Device 1 PR #27 remains draft; its host descriptor is API 1.0.0 and its broker/catalogue omit the Diagnostics method. Device 2 remains API 1.1.0. Do not downgrade or integrate speculatively.

PR #4 remains open/draft/unmerged; SM-02 joint integration remains HOLD.

## Latest Device 2 qualification — CI #335

- Exact source/test head 6d7e2d6fa4e38102c44038a261e0b815b92b2fac; CI #335 / 52193280360: SUCCESS — 163 passed, 0 failed, 0 skipped; full Goal 1 verification passed.
- SDK hardening now snapshots host messages before queueing/processing and enforces 64 KiB, 2,048-node, depth-20 and 256-member/item limits. Unsafe accessors/Proxy traps and resource-limit violations fail closed; queued messages cannot be altered after enqueue.
- Existing 64-message re-entrant queue bound and subscription-time teardown regression remain passing.
- Diagnostics package digest unchanged: 10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c; placeholder signature, trust not evaluated, host test blocked and not host-installable.

Matched Gate B remains NOT READY: Device 1 still exposes API 1.0.0 and lacks diagnostics.report.present@1; accepted common API 1.1.0 and physical-device lifecycle evidence are absent. SM-02 remains HOLD.


## SDK lifecycle listener resource hardening — CI #338 — 28 December 2026

- Source/test head: `994895516b41ad41f515d50e8a98f5ae5cc39bbb` (source blob `4ad8a5906b9b4e3466a13287aca031b848435fec`; test blob `a6419be8ee1bbc61263c15bc92b8cb35d8e42ce6`).
- Added a per-client ceiling of 64 distinct lifecycle listeners. Re-registering the same callback does not consume another slot; attempting a 65th distinct callback throws a fixed `RESOURCE_LIMIT` error; unsubscribing frees a slot. The TypeScript API declaration documents the bound.
- Closed a listener-retention gap on normal session termination: all registered callbacks receive the terminal `lifecycle.stop` event, then the SDK clears the listener set. A regression confirms unsubscribe returns false after stop because the listener has already been released.
- CI #337 / run [52197448421](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197448421): **SUCCESS — 165 passed, 0 failed, 0 skipped**; bounded listener registration and slot reuse passed.
- CI #338 / run [52197590509](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52197590509): **SUCCESS — 166 passed, 0 failed, 0 skipped**; terminal-stop listener cleanup plus all Goal 1 contract/schema/privacy/Ajv/hostile ZIP/Commons Compress/deferred package, template and reproducible package checks passed.
- Universal Diagnostics package digest remains `10f76edc7c5ac7a302d4f397ee54be6b4e9b3d3806cdb326a289210f52f4ce0c`. Signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, and `hostInstallable=false`.
- This is bounded SDK-local evidence only. It does not change Host API 1.1.0, grant host capability, or prove Device 1 runtime/physical-device acceptance.


## Latest Device 2 local qualification — CI #350

- Exact source/test head `52e9c9e27738492019c20918807de096bb0ce168`; exact-head CI [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704): **SUCCESS — 169 passed, 0 failed, 0 skipped**.
- Report v1 semantic validation now checks that aggregate plugin-state and permission counts cannot undercount visible detailed records; the `not-requested` wire state is mapped to `notRequested`. Three new schema-valid negative fixtures are rejected.
- The simulated publisher model now retains idempotency operation binding after provider failure and binds approval receipts to report digest + destination + key. Conflicting retries/replays are rejected before provider invocation.
- Detailed audit: `docs/audits/REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md`.
- Device 2 plugin-side validation/reference hardening is green. It does not alter the draft contract or imply host implementation.
- **Matched Gate B remains NOT READY.** Device 1's current host contract/API, Diagnostics method/provider, report persistence/native UI and real host test route remain unaccepted/unimplemented. No package-profile relaxation or speculative adapter. SM-02 remains HOLD.
