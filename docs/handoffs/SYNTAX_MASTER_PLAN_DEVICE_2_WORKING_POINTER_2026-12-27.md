# SYNTAX Master Plan — Device 2 Working Pointer

**Authority:** The single source of truth for the SYNTAX Plugin Management System is the Device 1 master plan in `PeareMichael/Syntax`.

**Read and follow this document before using older Device 2 roadmap or handoff notes:**

[SYNTAX — Plugin Management System Master Plan and Single Source of Truth](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/SYNTAX_PMS_MASTER_PLAN_AND_SOURCE_OF_TRUTH_2026-12-27.md)

## Device 2 ownership

Repository: `PeareMichael/Syntax-plugin-foundation`

Device 2 owns the universal plugin template, SDK, plugin-side tooling, package conventions and validation, minimal non-Diagnostics example, Universal Diagnostics reference plugin, local harness/fixtures/conformance tests, sanitised report schema, host-mediated publisher-interface contract/tests and reproducible package handoff.

Device 2 does not own the Android host, PMS installation authority, publisher trust decisions, host permissions, secure host installer/rollback, production runtime/broker enforcement, host report validation/storage or physical-device acceptance.

## Device 2 autonomous start point

1. Recover exact current repository branch, HEAD commit, relevant PRs and CI.
2. Audit the template, SDK, Diagnostics, fixtures, local harness, report schema and publisher interface.
3. Read the Device 1 master plan and recover the exact accepted host contract. Draft/candidate versions are not production-authoritative.
4. Reconcile actual implementation and executed tests; do not assume historical 100% local completion.
5. Create a gap matrix and autonomously complete Device 2-owned work in the master plan's phase order.

## Device 2 finish point

Device 2 is complete only when the universal template/SDK is reusable, a minimal non-Diagnostics example and Universal Diagnostics both conform, package generation/validation is deterministic, report/publisher contracts are versioned and tested, plugin-side CI/tests pass, and a reproducible integration handoff includes exact commit, accepted contract pin, package SHA-256, schema/fixture hashes, test evidence and limitations.

Local tests, simulations and mocks are plugin-side evidence only. Never claim they prove Device 1 host installation, trust, permissions, runtime execution or physical-device acceptance.

## Operating rule

The Device 1 master plan governs shared phases, dependencies, acceptance, approval boundaries and overall completion. This pointer is not a second roadmap. If a discrepancy appears, record it and follow the master plan until the owner resolves it.


## Permanent dual-device coordination

Follow the permanent protocol and canonical ledger referenced by the Device 1 master plan:
- Protocol: [SYNTAX Dual-Device Coordination Protocol](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/coordination/SYNTAX_DUAL_DEVICE_COORDINATION_PROTOCOL_2026-12-27.md)
- Ledger: [SYNTAX Dual-Device Coordination Ledger](https://github.com/PeareMichael/Syntax/blob/milestone/device-1-host-autonomous-remaining-work-2026-12-26/docs/coordination/SYNTAX_DUAL_DEVICE_COORDINATION_LEDGER_2026-12-27.md)

### Required behaviour on Device 2

When the user says **Continue**, **Continue development**, or **Development**:
1. Identify this workstream as DEVICE_2 from this repository, `PeareMichael/Syntax-plugin-foundation`.
2. Recover and read the Device 1 master plan, protocol and latest canonical ledger.
3. Reconcile this repository's live branch, HEAD, PRs, CI, source and executed tests, plus the latest Device 1 handoff.
4. Continue the next eligible DEVICE_2-owned task in the shared phase order. Do not take over Device 1 work.
5. If blocked by Device 1, create a precise handoff/dependency request in this repository, propose a ledger update, and continue safe independent work.
6. Publish results with exact branch, commit, paths, hashes, tests actually run, CI and limitations. Device 1 must independently consume and accept the handoff before dependent work is considered unblocked.

For **Show progress**, report Device 2 progress and the latest verified shared state. For **Coordinate** or **Check the other device**, reconcile records from both repositories without assuming uncommitted work. For **Stop/Pause**, record the resume point and visibly present DEVELOPMENT.

Device 2 cannot directly edit Device 1's canonical ledger unless an authorized, verified write path is available and actually used. The normal route is a Device 2 proposal/handoff followed by Device 1 reconciliation. This is not a second roadmap and grants no new permissions.


## Current Phase 0 audit handoff — H-0002 (27 December 2026)

<escape>**Producer status:** HANDED_OFF_PENDING_CONSUMER; Device 1 acceptance has not been claimed.</escape>

- Handoff ID: `H-0002` (Device 1 request for Device 2's independent Phase 0 audit/status).
- Audit report: [Phase 0 Device 2 Plugin Foundation Baseline Audit](../audits/PHASE0_DEVICE2_PLUGIN_FOUNDATION_BASELINE_2026-12-27.md).
- Canonical report path: `docs/audits/PHASE0_DEVICE2_PLUGIN_FOUNDATION_BASELINE_2026-12-27.md`.
- Report creation commit on this canonical branch: `66ad7d3e3eb4505931d78e6a980c7503eac5cea9`.
- Report blob SHA: `df005127efe66895ffc8451bd162c1b46dc2d22e`.
- Implementation PR: [Device 2 PR #4](https://github.com/PeareMichael/Syntax-plugin-foundation/pull/4), open/draft/unmerged.
- Implementation branch/head: `device-2/universal-plugin-foundation-2026-12-26` / `ccd9853c9d9784013b1a6356e07d072ac4703440`.
- Exact-head CI: [run 52030812244](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52030812244), SUCCESS; 96 tests passed, 0 failed.
- Consumer action: Device 1 independently verifies the report, live PR/CI refs and branch/path, then records ACCEPTED, REJECTED or NEEDS_CHANGES in the canonical ledger. Until then, Phase 0 cross-device reconciliation remains open and Phase 1 contract pinning remains blocked.


---

## Refreshed Phase 0 producer handoff — H-0002 refresh (27 December 2026, 00:39 UTC)

**Producer status:** HANDED_OFF_PENDING_CONSUMER. Device 1 consumer acceptance is not claimed.

- **Refreshed audit:** [Phase 0 Device 2 Plugin Foundation Baseline Audit](../audits/PHASE0_DEVICE2_PLUGIN_FOUNDATION_BASELINE_2026-12-27.md).
- **Audit report commit:** `5a2d0f2a57ad93097473b0bec91971ec1f430d79`.
- **Audit report blob:** `82ed44b867a2d5d549f33832d3de6994530d0546`.
- **Canonical coordination branch:** `milestone/device-2-plugin-foundation-autonomous-remaining-work-2026-12-26`; this pointer refresh follows the audit commit above. The feature/PR branch is separate.
- **Implementation branch and exact live HEAD:** `device-2/universal-plugin-foundation-2026-12-26` / `d311a63c00bb05becb95c8e1840782062a407136`.
- **PR #4:** [open / draft / unmerged](https://github.com/PeareMichael/Syntax-plugin-foundation/pull/4); exact head `d311a63c00bb05becb95c8e1840782062a407136`, base `device-2/diagnostics-test-prep`.
- **Exact-head CI:** [run 52032701911](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52032701911), SUCCESS; `contract-conformance` job ID `160882738311`; **103 tests passed, 0 failed**. Workflow log identifies the exact source commit as `d311a63c00bb05becb95c8e1840782062a407136`.
- **Latest improvement:** guarded SDK transport interface inspection and receiver-preserving captured `send`/`subscribe` methods; tests cover hostile accessors/Proxies, revoked Proxy and adapter receiver preservation.
- **Host boundary:** Diagnostics test package remains placeholder-signed, publisher trust NOT_EVALUATED, host test BLOCKED and `hostInstallable=false`. This is plugin-side CI only.
- **Consumer action:** Device 1 must fetch/read back this exact audit and pointer, independently verify the branch/PR/source/test/CI evidence, reconcile the Device 2 gap matrix against its own completed host audit, and record ACCEPTED / REJECTED / NEEDS_CHANGES in the Device 1 canonical ledger.
- **Phase status:** Shared Phase 0 remains IN PROGRESS — NOT COMPLETE pending Device 1 consumer verification. Phase 1 remains BLOCKED_ON_PHASE_0. The Device 1 host baseline `0.1.0-draft` / API `1.0.0` and Device 2 candidate `0.2.0-draft` / API `1.1.0` are not reconciled or promoted.

This pointer is a navigation/handoff record, not a second roadmap. The Device 1 master plan remains authoritative. No merge, contract migration, signing, publisher enrolment, APK build, installation, publication, deployment or release was performed.
