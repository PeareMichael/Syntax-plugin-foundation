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


---

## Phase 1 Device 2 consumer review — H-0003 (27 December 2026)

**Producer disposition:** CONSUMER REVIEW COMPLETE — CHANGES REQUIRED BEFORE CANDIDATE PROMOTION. Device 1 acknowledgement and owner acceptance are pending.

- Review: [Phase 1 Device 2 Contract Consumer Review](../contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md).
- Review commit: `93f544fb18ac1c2e7e5f73457ee2a3847210cd01`.
- Review blob: `9ac822423bd7a6812ee4572bd63a93c348bda209`.
- Reviewed Device 1 matrix commit/blob: `4c680bb66b497541f79a1411904512464ae5b03e` / `dbab522a9b31a2efb00c2886faa3977df2beabd0`.
- Independently compared Device 1 host fixture index blob `8f7fb7e18738bba74f39b3228fa608f25aae237c` with Device 2 immutable candidate fixture index blob `6cd090451842b570551f11acedbfa0e1605712de`.
- Confirmed one omitted schema-negative vector (`manifest.invalid-runtime-pair.json`) and eight omitted semantic-negative vectors: trailing slash, trailing dot, reserved device name, case-fold collision, incompatible host API, exclusive maximum host API, unknown capability and unsupported capability version.
- Confirmed package-profile deltas: payload files 200 → 61; expanded payload 50 MiB → 25 MiB; total ZIP entries 205 → 64; explicit directory entries accepted/ignored → forbidden; data descriptors conditionally accepted → forbidden. Compressed size, per-file expanded size and expansion ratio remain 25 MiB, 5 MiB and 100:1 respectively.
- Reviewed Diagnostics capability/method, host-generated report/privacy boundary, host-mediated publisher interface, unresolved host `packageName` mapping and REQUEST_TIMEOUT deadline/cancellation ownership.
- **Device 2 recommendation:** retain both draft pins unchanged; restore or replace all nine negative vectors on a separate candidate-preparation branch; Device 1 aligns host parser/resource ceilings and defines host identity mapping; both sides cross-test exact candidate pins; owner explicitly accepts one reconciled contract before any production pin/migration.
- Consumer handoff H-0003 is published; Device 1 must independently read back and acknowledge in its canonical ledger. No consumer acceptance is claimed.
- Device 2 will proceed with the nine-vector fixture restoration and other independent Cycle 5 work. Host-dependent installation/runtime remains outside Device 2.

### CI #236 retry closeout

- Run `52044310190`, attempt 1 failed because Maven Central returned HTTP 429 resolving `exec-maven-plugin:3.5.1`; this was an external dependency rate-limit, not a test failure.
- Failed-job-only retry attempt 2 completed SUCCESS. Job `contract-conformance` ID `160924502106`; exact source/test commit `612153db22f067ab24b9763bf83e542635768f0e`.
- Complete Goal 1 suite: **130 passed, 0 failed, 0 skipped**. Python contract validator (82 checks), Diagnostics report schema/privacy, independent Ajv, deterministic 44-case hostile ZIP corpus, Commons Compress structural probe, deferred package/streaming checks, universal starter/package/Diagnostics smoke and deterministic package reproduction passed.
- The run remains plugin-side/local reference evidence. It does not prove host trust, admission, consent, installation, runtime, report storage or physical-device acceptance. Diagnostics signature remains `TEST_PLACEHOLDER_NOT_A_SIGNATURE`, publisher trust `NOT_EVALUATED`, host test `BLOCKED`, `hostInstallable=false`.


### H-0003 tested candidate follow-up — 27 December 2026

- H-0003 review updated with candidate restoration evidence; review file commit: `06fe35ba042b5ff0423560983afb132c313a68be`; new review blob: `3138ded40b9105503005ea383a57943a07d92d3c`.
- Candidate branch: `work/phase1-contract-0.2.0-fixture-restoration-2026-12-27`; tested head `eceaa1c5adb5c99cbbd53667995c4ba8f0776f9d`.
- Candidate CI [52045976345](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52045976345): SUCCESS — Python 91 checks; all nine restored negative vectors tested for exact expected failure reasons; Ajv/index parity; hostile ZIP 44 cases; Commons Compress and deferred package/streaming checks passed.
- The immutable candidate snapshot remains `1f9d3233befd44851fcf4e8e934891b8f6a022ea`; no contract migration or production pin. Device 1 consumer acknowledgement and owner acceptance remain pending.
- Device 2 full Goal 1 CI #236 retry [52044310190](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52044310190), attempt 2: SUCCESS, 130/130 tests on exact source/test commit `612153db22f067ab24b9763bf83e542635768f0e`.
- Implementation branch documentation commits now record the result; current implementation branch head is to be resolved from the live ref, not inferred from a prior test commit.


## SM-01 D2-01 five-cycle evidence re-audit — complete (27 December 2026)

- Report: [SM-01 Device 2 Five-Cycle Evidence Re-audit](../audits/SM01_DEVICE2_FIVE_CYCLE_EVIDENCE_REAUDIT_2026-12-27.md).
- Report commit: `85b53012109c10dbfda4364252ad24acfaa4cfa7`; read-back blob: `8e0d3211f0a01084bff68cce6f656cdaf5fd135d`.
- All five cycle closeout CI runs were fetched and their job logs inspected: V0.2 32/32, V0.3 44/44, V0.4 51/51, V0.5 55/55, V0.6 59/59; all exact source commits and job conclusions match the cycle records.
- Current implementation source/test head `4ffd47e551cea14f2bad30868d341bb84ca78085`; CI #253 [52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654) SUCCESS, **131/131 tests**, including new post-stop/post-dispose lifecycle subscription semantics regression.
- D2-01: COMPLETE. D2-02 through D2-10 remain in SM-01 according to the report's ownership/dependency table. Real host acceptance remains blocked pending Device 1.


## SM-01 plugin-ready handoff — H-0004 (27 December 2026)

**Producer status:** PUBLISHED — DEVICE 1 CONSUMER ACKNOWLEDGEMENT PENDING.

- Handoff: [SM-01 Device 2 → Device 1 Plugin-Ready / Host Integration Handoff](SM01_DEVICE2_PLUGIN_READY_HANDOFF_H0004_2026-12-27.md).
- Handoff commit: `66caa67ff3bafceff15fc3e6509a71116dfb6438`; read-back blob: `80adb0c3893bf7652910366b8ac28bcdd626bbed`.
- Exact source/test head: `4ffd47e551cea14f2bad30868d341bb84ca78085`; CI #253 [52046291654](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046291654) SUCCESS, 131/131 tests.
- Foundation Demo test package SHA-256: `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`.
- Universal Diagnostics test package SHA-256: `1c47535787f1a85459b325cbd2c2d2de1e3aea1508afd2130e2a33f2fed5e656`; placeholder signature only, trust NOT_EVALUATED, host test BLOCKED, `hostInstallable=false`.
- H-0003 Phase 1 contract consumer review and D2-01 five-cycle re-audit are also published. Both contract pins remain draft/unpromoted; owner acceptance is pending.
- Device 1 must independently consume H-0003/H-0004, resolve host-owned package/API gaps and return exact host runtime/entrypoint/transport/test route before any adapter or SM-02 integration.



## D2-03 exact-pin cross-repository comparison — CI #255

- Consumer review update commit: `77e9445337e16652982cfc47180832cc218ac639`; review blob: `92304941dfc5324f3b580de04ffdd536705bf153`.
- Five-cycle audit update commit: `d8417e20af9877becb6155196eee4b99b5a049bb`; audit blob: `93cc2cea1eadab652df10918f59cf8a8fca4ce51`.
- H-0004 handoff update commit: `d5a9306e8824c8907c0936a585d2df9c33a7634b`; handoff blob: `56382208a019c3543ab06cacceb906fa8c5c86d1`.
- Cross-repository comparison script/workflow head: `6da4122d8e1ad4ede42651a3b93c9076ae1c5887`; exact CI #255 [52046641058](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046641058): SUCCESS.
- Verified the known fixture parity and package/capability/protocol deltas against exact Device 1 baseline `0d3045c28aa98aa54447e26b4c11f8924f8a515a` and Device 2 candidate base `1f9d3233befd44851fcf4e8e934891b8f6a022ea`.
- D2-03 cross-repository automation is complete for the current two pinned draft profiles. The comparison is read-only and explicitly not contract acceptance.


### D2-04 exact-head timeout and late-response regression — 27 December 2026

- Source/test head `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; CI #256 [52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): SUCCESS, **132/132 tests**.
- The new test covers host-delivered `REQUEST_TIMEOUT`, safe fixed error mapping, pending-request cleanup and rejection of a late response. It does not add a local SDK timer or invent host deadline semantics.
- D2-04 plugin-side timeout/error/late-response test increment: verified; host-owned deadline, cancellation and real session semantics remain pending Device 1's accepted API.


## Final implementation-branch read-back — 27 December 2026

- Live implementation branch documentation tip: `f582fc7e9ccba7c7a9fb5c0f1f6d0af44db15658`.
- Source/test head remains `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`; exact CI #256 SUCCESS, 132/132.
- PR #4 independently rechecked: OPEN / DRAFT / UNMERGED.
- Latest read-back blobs: host handoff `e5680ec996dd5e5b9665ebf2d3d08cbe18f4d0d7`; Start Here `955ab21539b4baf06babc447686edb8e91b857d8`; progress `4753ca98b1cebf33d4defac837c168088091bf42`; compatibility matrix `963af5b1400227470eab2cea343ccc3d0282e7c0`.


### Final branch and PR read-back — 27 December 2026

- Implementation branch docs tip `f582fc7e9ccba7c7a9fb5c0f1f6d0af44db15658`; tested source/test head `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`.
- CI #256 [52046718332](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52046718332): SUCCESS, 132/132.
- PR #4: OPEN / DRAFT / UNMERGED. No merge or retargeting.
- Latest read-back blobs: Start Here `955ab21539b4baf06babc447686edb8e91b857d8`; progress `4753ca98b1cebf33d4defac837c168088091bf42`; host handoff `e5680ec996dd5e5b9665ebf2d3d08cbe18f4d0d7`; compatibility matrix `963af5b1400227470eab2cea343ccc3d0282e7c0`.
- Device 1 consumer acknowledgement for H-0003/H-0004 and owner contract acceptance remain pending.


## Cross-plan sequencing clarification — 27 December 2026

- Device 1's SYNTAX 0.2.3 installer/updates and full UI queue remains Device 1's highest-priority milestone. Device 2 does not edit or expand Device 1 browser/installer/UI or host authority.
- The newer 27 December Parallel Device Completion & Joint Integration Plan explicitly supersedes the earlier Device 2 maintenance-only direction and assigns Device 2 the bounded SM-01 D2-01 through D2-10 plugin-side readiness work in parallel.
- Therefore Device 2 continues the defined plugin-side SDK, template, package, Diagnostics, report/privacy, compatibility, tests and handoff work; this is not permission for unbounded new framework scope, host runtime implementation, contract migration or SM-02 integration before matched readiness.
- Current Device 2 evidence: source/test head `61aace79bdf4adf1bdcd5fc3c200b2ba550147bf`, CI #256 SUCCESS 132/132; cross-repository draft comparison CI #255 SUCCESS. PR #4 remains open/draft/unmerged.
- Device 1 consumer acknowledgement for H-0003/H-0004 and explicit owner contract acceptance remain pending.


## D2-05 through D2-10 qualification update — 27 December 2026

**Producer status:** DEVICE 2 PLUGIN-SIDE EVIDENCE UPDATED — DEVICE 1 CONSUMER ACKNOWLEDGEMENT STILL PENDING.

- Current implementation source/test head: `a6ba5b1407476dd566ba263a507e022c94976a4c`.
- Exact-head CI #260 [52047635657](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047635657): SUCCESS, **135 passed, 0 failed, 0 skipped**.
- D2-05: package build/inspection, hostile archive, package boundaries and reproducibility reverified against the immutable Device 2 0.2.0-draft candidate. The final host profile is still unaccepted.
- D2-06: Universal Diagnostics enforces one report attempt per SDK client/session, with a fixed `RESOURCE_LIMIT` result on repeats. CI #259 [52047603576](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047603576): SUCCESS, 133/133.
- D2-07: report semantic validation now checks exact severity-count distribution against recent error records. New schema-valid/semantic-invalid fixture `invalid-severity-counts.json`. CI #258 [52047572810](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047572810): SUCCESS, 132/132.
- D2-08: publisher reference tests bind approval to exact report digest and reject malformed idempotency keys before provider invocation. Simulated only.
- D2-09: Diagnostics test package SHA-256 `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`; Foundation Demo SHA-256 `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`. Byte-for-byte package reproduction passed in CI #260.
- D2-09 provenance: `docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json`, exact source/test commit `a6ba5b1407476dd566ba263a507e022c94976a4c`, file blob `c91bf95682fa50fdecc85c27a52729dc103833bf`.
- D2-10: five-cycle evidence remains audited; host lifecycle remains blocked and Goal 1 is not declared complete.
- All artifacts remain test-only: placeholder signature, publisher trust NOT_EVALUATED, host test BLOCKED, `hostInstallable=false`.
- No Device 1 source, host authority, immutable contract pin, PR state, signing, installation, APK, publication, deployment or release was changed.


### Current SM-01 status — D2-05 through D2-10

- Latest implementation source/test head `a6ba5b1407476dd566ba263a507e022c94976a4c`; CI #260 [52047635657](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047635657): SUCCESS, 135/135.
- D2-05 package toolchain and reproducibility locally verified against draft candidate; final host profile pending.
- D2-06 one-report-attempt-per-client enforcement passed CI #259, 133/133.
- D2-07 report severity distribution semantic check and negative fixture passed CI #258, 132/132.
- D2-08 publisher interface approval-digest and idempotency-negative tests included in CI #260.
- D2-09 reproducible package digests and provenance record published.
- D2-10 five-cycle audit retained; actual host install/lifecycle remains blocked.
- Device 1 consumer acknowledgement and owner contract acceptance remain pending.


## Exact PR-head reconciliation and CI transient — 27 December 2026

- Live PR #4 is OPEN / DRAFT / UNMERGED. Its head branch is `device-2/universal-plugin-foundation-2026-12-26`, exact PR head `d13636805350dc3b5cb51ca38f70c6061ad0208a`; base remains `device-2/diagnostics-test-prep`.
- The tested source/test head is `a6ba5b1407476dd566ba263a507e022c94976a4c`; CI #260 [52047635657](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047635657) is SUCCESS, 135/135.
- Comparing tested source/test head to current PR head shows six later files only: five documentation updates and the JSON artifact provenance record. No source, test, workflow, schema or package-tooling files changed after the tested head.
- Earlier CI #257 [52047570579](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047570579) failed at the Commons Compress setup because Maven Central returned HTTP 429 while resolving `exec-maven-plugin:3.5.1`; it did not reach the structural probe. The subsequent CI #258 [52047572810](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52047572810) passed the same structural stage and full suite (132/132), followed by CI #259 (133/133) and #260 (135/135). Treat #257 as transient dependency-rate-limit failure, not a source regression.
- Current implementation branch tip/PR head `d13636805350dc3b5cb51ca38f70c6061ad0208a`; latest tested source/test commit `a6ba5b1407476dd566ba263a507e022c94976a4c`.


## Latest D2-05 through D2-10 evidence — 27 December 2026



## 27 December 2026 — D2-05 through D2-10 qualification follow-up

- Exact plugin source/test head: `4635b28e07c8a4ed83a97b5cbb76011f819b5d55`.
- Exact-head CI #267 [52048609776](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048609776): **SUCCESS — 138 passed, 0 failed, 0 skipped**. Python report semantic/privacy fixtures, independent Ajv, hostile ZIP structural probe, deferred package/streaming checks and complete Goal 1 suite passed.
- D2-05 package-profile boundary tests: exactly 61 payload files accepted and inspected as 64 ZIP entries; 62 payload files rejected by manifest validation before archive creation. This qualifies only the immutable Device 2 `0.2.0-draft` candidate, not the final Device 1 host profile.
- D2-07 privacy: new schema-valid semantic-negative fixtures reject a bare IPv4 endpoint and a MAC hardware identifier in report display text. Python semantic validation and the publisher reference model both reject these values.
- D2-08 publisher simulation: the added test proves these sensitive values are rejected before any provider call. No real provider, credentials or publication was used.
- D2-09: CI #267 regenerated and inspected the reference packages; Foundation Demo SHA-256 `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics SHA-256 `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. Updated provenance records the exact source/test head, run, schema and privacy fixture blobs.
- D2-10: five-cycle evidence remains audited, but actual host install/lifecycle acceptance remains blocked; Gate B / matched readiness is not claimed complete.
- CI #266 exposed two assertions in the newly added boundary test that incorrectly read the build output instead of the inspector output and expected a numeric schema error message. The test was corrected; CI #267 is the passing exact-head evidence. The failed run remains visible in history.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. H-0003/H-0004 consumer acknowledgement and owner acceptance remain pending. No final host profile, production pin, host API/test route, signing, installation, APK, publication, deployment or release is claimed.


## Superseding exact-head qualification — CI #270 — 27 December 2026

- Latest verified plugin source/test commit: `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`.
- Exact-head CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): **SUCCESS — 140 passed, 0 failed, 0 skipped**. This supersedes CI #267 as the latest source/test acceptance checkpoint; #267 remains a valid earlier checkpoint.
- D2-05 package boundary evidence now covers: 61 payload files accepted / exactly 64 ZIP entries; 62 payload files rejected before archive creation; a single 5 MiB file accepted; 5 MiB plus one byte rejected before archive creation. All are qualified against the immutable Device 2 0.2.0-draft candidate only.
- D2-07 report privacy fixtures additionally reject `content://` and FTP URI schemes, UNC paths, and named DNS endpoints with ports, alongside bare IPv4 addresses and MAC hardware identifiers. The Python semantic validator passes every added schema-valid negative fixture.
- D2-08 simulated publisher checks reject these URI/path/network identifier classes before invoking the provider. No real provider or credentials are used.
- D2-09 CI #270 regenerated and inspected both packages with unchanged SHA-256 values: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`. Provenance now pins the exact source/test commit, CI run, schema and all seven newly added semantic-negative report fixture blobs.
- CI #268 and #269 failed on two test-harness defects: the 5 MiB rejection assertion expected prose not emitted by JSON Schema, and an escaped UNC test literal caused a JavaScript syntax error. Both were corrected in `ac79241f6ffeaeb64fa6d0e833fb7629bab40f07`; CI #270 proves the repaired tests pass. Failed runs remain visible.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. H-0003/H-0004 consumer acknowledgement, Device 1 owner acceptance, final package profile, accepted host APIs and host test route remain pending. No host/runtime/device acceptance, signing, installation, APK, publication, deployment or release is claimed.


## Final live PR / source-test reconciliation after CI #270 — 27 December 2026

- Live implementation branch and PR #4 head: \`device-2/universal-plugin-foundation-2026-12-26\` / \`56145a86d4e5230506fc453fd5f93f0cc49c9aee\`.
- PR #4 remains **OPEN / DRAFT / UNMERGED**, base \`device-2/diagnostics-test-prep\`.
- Latest source/test commit: \`ac79241f6ffeaeb64fa6d0e833fb7629bab40f07\`; exact-head CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): **SUCCESS, 140 passed, 0 failed, 0 skipped**.
- GitHub compare from the tested source/test commit to the current PR head shows exactly seven documentation-only files changed: \`docs/COMPATIBILITY_MATRIX.md\`, \`docs/DEVICE_2_HOST_HANDOFF.md\`, \`docs/DEVICE_2_START_HERE.md\`, \`docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_CLOSEOUT_2026-12-26.md\`, \`docs/DEVICE_2_UNIVERSAL_DIAGNOSTICS_PROGRESS.md\`, \`docs/contracts/DIAGNOSTICS_REPORT_SPECIFICATION.md\`, and \`docs/handoffs/DEVICE2_PLUGIN_ARTIFACT_PROVENANCE_V1.json\`. No source, test, workflow, schema or package-tooling changes follow the tested commit.
- H-0003 consumer acknowledgement and H-0004 consumer acknowledgement remain pending in Device 1 coordination. Device 1's canonical ledger still records the Device 2 Phase 1 consumer review as pending; Device 2 does not edit that ledger.
- The immutable \`0.2.0-draft\` candidate remains unchanged, owner-unaccepted and not production-pinned. Final host package profile, accepted host APIs and executable host test route remain blocked. No host/runtime/device acceptance is claimed.



## H-0003 consumer response and matched-readiness result — 27 December 2026

- Device 2 has now completed its response against Device 1's exact compatibility matrix commit `4c680bb66b497541f79a1411904512464ae5b03e` / blob `dbab522a9b31a2efb00c2886faa3977df2beabd0`. The response is recorded in `docs/contract-reconciliation/PHASE1_DEVICE2_CONSUMER_REVIEW_2026-12-27.md`.
- Matched readiness is **NOT READY**: Device 2 plugin-side draft evidence passes CI #270 (140/140), but Device 1 host package-profile/parser limits, `packageName` mapping, Diagnostics host API/broker/report route and owner acceptance remain unresolved.
- This completes the Device 2 consumer review response only. Device 1 acknowledgement of H-0003/H-0004 and explicit owner acceptance remain pending. Do not begin adapter/host tests until Device 1 supplies the accepted host implementation and real test route.


## Latest PR head read-back — 27 December 2026

- Live implementation PR #4 head at this read-back: \`b2ce1d65c3bac1c3c5e20475a4789bdfa8c7a057\`; PR remains OPEN / DRAFT / UNMERGED.
- Compared with the tested source/test commit \`ac79241f6ffeaeb64fa6d0e833fb7629bab40f07\`, the current PR head still differs only in the seven documented handoff/progress/specification/provenance files; no source, test, workflow, schema or package-tooling change follows the tested commit.
- Latest exact-head source/test evidence remains CI #270 [52048880212](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52048880212): SUCCESS, 140/140.
- Device 2's H-0003 consumer response is now fully documented as a matched-readiness **NOT READY** disposition. Device 1 acknowledgement of H-0003/H-0004 and explicit owner acceptance remain pending.



## Latest exact-head plugin-side verification — CI #283 — 27 December 2026

- Exact source/test head: `7fb810f43ff05f5f2f323d6876acbe43574a14f2`.
- Exact-head CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693): **SUCCESS — 141 passed, 0 failed, 0 skipped**. Both the Python semantic validator and independent publisher reference-model tests passed the new IPv6 and internal-DNS cases.
- D2-07/D2-08 privacy additions: the report semantic validator now parses IPv6 candidates with Python's `ipaddress` implementation (avoiding timestamp false positives); the simulated publisher rejects compressed/bracketed IPv6 and internal DNS endpoint suffixes before provider invocation. DNS suffix matching remains bounded to known public and private/internal suffixes so dotted plugin IDs such as `com.syntax.diagnostics` are not falsely rejected.
- New schema-valid negative fixture: `invalid-ipv6-endpoint.json`, blob `979bc7510f596434908d13d6d3beda2a18fde8c8`. The complete report privacy suite passed in CI #283.
- This supersedes CI #270 as the latest plugin-side verification checkpoint. Earlier failed CI #274–#281 attempts exposed and corrected test-harness/regex defects; those runs remain visible and are not counted as passes.
- Package boundary evidence and reproducible package SHA-256 values remain unchanged; the immutable Device 2 `0.2.0-draft` candidate is still not a final accepted host profile.
- PR #4 remains **OPEN / DRAFT / UNMERGED**. Device 1 consumer acknowledgement/owner acceptance, final package profile, host APIs and host test route remain pending. No host/runtime/device acceptance or release is claimed.


## Superseding exact-head and package-profile addendum — CI #283 — 27 December 2026

- Latest plugin source/test commit: \`7fb810f43ff05f5f2f323d6876acbe43574a14f2\`.
- Exact-head CI #283 [52049694693](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049694693): **SUCCESS — 141 passed, 0 failed, 0 skipped**. This supersedes CI #273 as the latest source/test checkpoint.
- D2-05 aggregate expanded-size boundary is now covered: the inspector accepts exactly 25 MiB / 26,214,400 bytes and rejects 25 MiB + 1 byte / 26,214,401 bytes. The deflated test packages remain below the 25 MiB compressed ceiling and 100:1 expansion ratio. Together with the existing 61/62 payload, 64 ZIP entry and 5 MiB per-file tests, this is still qualification of the immutable Device 2 \`0.2.0-draft\` candidate only.
- D2-07/D2-08 privacy now includes parsed IPv6 endpoint detection and bounded internal DNS suffix matching; schema-valid IPv6 fixture and publisher-reference-model rejection are included in CI #283. Rejected values do not reach the simulated provider.
- D2-09 package digests remain unchanged: Foundation Demo \`df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b\`; Universal Diagnostics \`2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da\`. Provenance now includes aggregate boundary and IPv6 evidence.
- CI #272 and #276 exposed test-only harness defects (template delimiter and IPv6 regex compilation); the fixes are covered by CI #283. Earlier failed runs remain visible and are not counted as passes.
- Current PR #4 head: \`343213092f06f4236065824a38b7a82b43160a73\`, OPEN / DRAFT / UNMERGED. Compared with the tested source/test commit, only seven documentation/provenance files have changed; no source, test, workflow, schema or package-tooling changes follow the tested commit.
- Matched readiness remains **NOT READY**. Device 1 acknowledgement of H-0003/H-0004 and owner acceptance remain pending; final host package profile, accepted host APIs and executable host test route remain blocked. No host/runtime/device acceptance or release is claimed.



## Matched-readiness evidence artifact — 27 December 2026

The structured Device 2 matched-readiness audit is now recorded at `docs/audits/DEVICE2_MATCHED_READINESS_2026-12-27.json` (commit `df5bc17ad4890e65c5bb9e72cd91d0bb08e61ebb`). It records plugin-side passes separately from final package-profile, paired host/adapter and physical-device gates, all of which remain blocked/pending Device 1 acceptance. The audit explicitly preserves PR #4 as open/draft/unmerged and forbids treating plugin-side CI as host acceptance.


## Latest exact-head verification — CI #288 — 27 December 2026

- Latest plugin source/test head: `d1d30990e248a82a614bec565c248a7a45e9c884`.
- Exact-head CI #288 [52049953248](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049953248): **SUCCESS — 142 passed, 0 failed, 0 skipped**.
- D2-05 now explicitly qualifies the compressed package ceiling: a structurally valid candidate ZIP whose compressed archive exceeds 25 MiB is rejected at the package-size preflight before ZIP parsing. The test uses five 5 MiB deterministic pseudo-random payloads so the archive exceeds the 25 MiB ceiling. Together with the earlier tests, coverage includes 61/62 payload-file count, 64 ZIP entries, 5 MiB/5 MiB+1 per-file, 25 MiB/25 MiB+1 expanded payload, and compressed archive size above 25 MiB.
- D2-07/D2-08 privacy tests for IPv6 and bounded internal DNS endpoint suffixes remain passing; D2-09 reference package digests remain unchanged and provenance is updated to CI #288.
- Qualification remains limited to immutable Device 2 `0.2.0-draft`; Device 1 final package profile/owner acceptance and host API/test route remain pending. PR #4 remains **OPEN / DRAFT / UNMERGED**. No host/runtime/device acceptance or release is claimed.


## Latest live PR reconciliation after CI #288 — 27 December 2026

- Current implementation PR #4 head: \`b58c794e40bf62ab14a82296a12de34c3158102b\`; PR remains **OPEN / DRAFT / UNMERGED**, base \`device-2/diagnostics-test-prep\`.
- Latest source/test head: \`d1d30990e248a82a614bec565c248a7a45e9c884\`; exact-head CI #288 [52049953248](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52049953248): **SUCCESS — 142 passed, 0 failed, 0 skipped**.
- Compare from source/test head to current PR head shows seven documentation/provenance files only. No source, test, workflow, schema or package-tooling changes follow the tested commit.
- D2-05 now includes compressed archive, aggregate expanded payload, per-file size, payload count and ZIP-entry boundaries, all against the immutable Device 2 \`0.2.0-draft\` candidate only. D2-07/D2-08 privacy includes IPv6 and internal DNS endpoint handling; D2-09 provenance is updated to CI #288.
- Matched readiness remains **NOT READY**. Device 1's canonical ledger still records the Device 2 consumer review as PENDING; H-0003/H-0004 acknowledgement and explicit owner acceptance remain outstanding. Final host profile, accepted host APIs and host test route remain blocked.



## Exact compressed-package ceiling qualified — CI #292 — 27 December 2026

- Latest source/test head: `9a062b574ace33f7e144c4ef1da487fc620593ab`.
- Exact-head CI #292 [52050287817](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050287817): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- D2-05 now proves both sides of the compressed package limit: an archive exactly 25 MiB is accepted, while an archive greater than 25 MiB is rejected before ZIP parsing. The same suite still passes exact 25 MiB expanded-payload acceptance and +1-byte rejection, per-file and file-count boundaries.
- CI #290 failed because the new exact-size fixture emitted invalid strict JSON; the fixture now emits the exact manifest bytes without an unnecessary trailing escape sequence. CI #292 verifies the corrected test. The failed attempt remains visible in history.
- The tested package profile remains immutable Device 2 `0.2.0-draft` only. No final host profile or Device 1 acceptance is claimed; PR #4 remains open/draft/unmerged.


## Latest exact-head confirmation — CI #295 — 27 December 2026

- Exact source/test head: `093393e1a8b3cd73adb11dbe947b6a00fbf17151`.
- Exact-head CI #295 [52050438247](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050438247): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- The exact 25 MiB compressed archive acceptance, greater-than-25 MiB preflight rejection, 25 MiB expanded payload boundary, per-file ceiling and 61/62 payload count tests all passed on this corrected head.
- CI #293/#294 exposed a nested Python/JavaScript newline-escaping defect in the exact-size fixture; the fixture now constructs valid strict manifest bytes without embedding a broken string literal. Those failed runs remain visible; #295 is the passing exact-head evidence.
- Device 2 remains qualified only against the immutable `0.2.0-draft` candidate. Final host profile, paired host acceptance and Device 1 owner approval remain pending. PR #4 remains open/draft/unmerged.


## Latest PR/source-test reconciliation after CI #295 — 27 December 2026

- Live PR #4 head: \`87487ae03ee560a1eab681201cc1e42749e20fd6\`; state **OPEN / DRAFT / UNMERGED**, base \`device-2/diagnostics-test-prep\`.
- Exact source/test head: \`093393e1a8b3cd73adb11dbe947b6a00fbf17151\`; CI #295 [52050438247](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050438247): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- Compare from the tested source/test head to the current PR head shows seven documentation/provenance files only; no source, test, workflow, schema or package-tooling changes follow the tested commit.
- D2-05 package candidate boundaries now include exact 25 MiB compressed archive acceptance, greater-than-25 MiB compressed archive rejection before ZIP parsing, exact 25 MiB expanded acceptance and +1 byte rejection, 5 MiB per-file acceptance and +1 byte rejection, and 61/62 payload plus 64 ZIP entry checks.
- D2-07/D2-08 privacy includes IPv4/IPv6, MAC, URI, Windows/UNC path, and bounded named DNS/internal endpoint rejection before simulated provider invocation. D2-09 package provenance records exact digests and CI #295.
- D2-10 matched readiness remains **NOT READY**. Device 1 coordination ledger still records Device 2 consumer review as PENDING; H-0003/H-0004 acknowledgement and owner acceptance remain outstanding. Final host package profile, accepted host APIs and host test route remain blocked.



## Latest URI privacy edge-case verification — CI #301 — 27 December 2026

- Exact source/test head: `da3bee3f188c778be40fa40b7e1222da2431dea9`.
- Exact-head CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- D2-07 and D2-08 now explicitly reject single-character URI schemes (`x://`), single-slash file URIs (`file:/`), and their matching path disclosures. The Python semantic validator and simulated publisher both passed the added cases. The report privacy provenance now pins ten schema-valid semantic-negative fixture blobs.
- This is plugin-side report/publisher validation only. No Device 1 host report generation, broker, provider or runtime is tested or accepted. Immutable contract pins and final host-profile blocker remain unchanged; PR #4 remains open/draft/unmerged.


## Latest URI privacy / exact-head reconciliation — CI #301 — 27 December 2026

- Latest source/test commit: \`da3bee3f188c778be40fa40b7e1222da2431dea9\`.
- Exact-head CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- Semantic and simulated publisher privacy now cover single-character URI schemes and \`file:\` URIs, as well as HTTP(S), FTP/content URI, IPv4/IPv6, MAC, Windows/UNC paths and bounded DNS/internal endpoints. Publisher rejection occurs before provider invocation.
- Latest live PR #4 head: \`814e399e371c582dca093d977a840aeadf648095\`, **OPEN / DRAFT / UNMERGED**. Compare from the tested source/test commit to this head shows seven documentation/provenance files only; no source, test, workflow, schema or package-tooling changes follow the tested commit.
- D2-05 exact compressed archive acceptance/rejection, aggregate expanded-size, per-file size, payload count and ZIP-entry boundaries remain passing against immutable Device 2 \`0.2.0-draft\` only. D2-09 provenance now records the current privacy fixtures and publisher checks.
- Matched readiness remains **NOT READY**. Device 1 coordination ledger still marks Device 2 consumer review PENDING; H-0003/H-0004 acknowledgement and owner acceptance remain outstanding. Final host package profile, accepted host APIs and executable host test route remain blocked.


## Final live PR pointer read-back — CI #301 — 27 December 2026

- Current implementation branch / PR #4 head: \`033a2b712365b2313858f3752947cc384da59c51\`; PR is **OPEN / DRAFT / UNMERGED**.
- Latest tested source/test head: \`da3bee3f188c778be40fa40b7e1222da2431dea9\`; CI #301 [52050780409](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52050780409): **SUCCESS — 143 passed, 0 failed, 0 skipped**.
- The exact compare from the tested source/test head to the current PR head contains only seven documentation/provenance files. No source, test, workflow, schema or package-tooling changes follow the tested commit.
- Device 1 coordination ledger read-back remains unchanged: Device 2 consumer review is **PENDING**. H-0003/H-0004 acknowledgement and explicit owner acceptance remain outstanding. Matched readiness is **NOT READY**; final host profile, accepted host APIs and host test route remain blocked.


## Latest plugin-side package/privacy evidence — CI #304 — 27 December 2026

- Exact source/test head: `0ce4429d40f328403d638a3d542469e0e413936c`.
- Exact-head CI #304 [52052635582](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52052635582): **SUCCESS — 144 passed, 0 failed, 0 skipped**.
- D2-05 strict ZIP inspection rejects unreferenced padding between local entries and before the central directory. Existing ZIP structural, metadata, path, overlap, ZIP64, compression, and resource-limit checks remain passing.
- D2-07/D2-08 now reject opaque URI schemes without slash delimiters, including `javascript:` and `data:`; simulated publisher rejects before provider invocation.
- D2-09 package digests remain unchanged: Foundation Demo `df9658c405aec3ea5c4bf0a7ee041645b6a91bd3802d96658d496f1a0a34165b`; Universal Diagnostics `2da34394159185d7a5c378c7f2c7fabd3f66716a172244eaeca9250964e774da`.
- Current implementation branch / PR #4 head after documentation/provenance update: `61a0c6b035cf36d33067da01e1e17033fe670f60`; PR remains **OPEN / DRAFT / UNMERGED**. Source/test head remains `0ce4429d40f328403d638a3d542469e0e413936c`; changes after it are documentation/provenance only.
- Device 1 ledger read-back: Device 2 consumer review remains **PENDING**. H-0003/H-0004 acknowledgement and owner acceptance are outstanding. Final host package profile, accepted host APIs and host test route remain blocked; matched readiness remains **NOT READY**.


## Device 2 consumer disposition for Device 1 Phase 1 matrix — 27 December 2026

**Reviewed source:** Device 1 matrix commit \`4c680bb66b497541f79a1411904512464ae5b03e\`, blob \`dbab522a9b31a2efb00c2886faa3977df2beabd0\`. This is a Device 2 consumer-side technical response only; it is not owner acceptance, a production pin, or permission to migrate.

### Consumer disposition

1. **Protocol and Diagnostics:** The 0.2.0-draft addition of \`diagnostics.report.present@1\` is a narrow additive protocol method, but it is not compatible with a 0.1.0 host that does not allowlist it. Old hosts must reject it. The capability remains default-deny; host dispatch-time grant/revocation checks, foreground user initiation, one request per launch, native report generation and no report-content return to plugin code are mandatory. Device 2 plugin/SDK tests are not host enforcement evidence.
2. **Package profile:** Device 2's pinned 0.2.0-draft toolchain enforces the candidate's 61 payload / 64 ZIP entry / 25 MiB expanded limits, 5 MiB per-file limit, no explicit directory entries, no data-descriptor flag, strict local/central metadata, and rejects unreferenced ZIP local-area bytes. Exact boundary and hostile archive evidence is plugin-side only.
3. **Fixture regression:** The nine omitted 0.1.0 negative cases now have equivalent named rejection subtests in \`tools/test/manifest-cli.test.js\`: runtime pair (schema), trailing slash, trailing dot, reserved device name, case-fold collision, incompatible host API minimum, exclusive maximum boundary, unknown capability, and unsupported capability version. CI #310 validates these tests. The immutable candidate fixture index and all immutable contract blobs remain unchanged; the old fixture files were not re-added to the snapshot.
4. **Device 1 source mapping and parser alignment:** Device 1 must still reconcile its 200/205/50 MiB limits against the candidate 61/64/25 MiB limits, align data-descriptor rejection and directory-entry policy, reconcile the descriptor's 50 MiB limit with the inspector's 25 MiB cap, and define the host-only \`packageName\` mapping. Device 2 does not invent a manifest field or conflate \`packageName\`, plugin ID and publisher ID. These are Device 1-owned implementation/documentation actions.
5. **Trust/runtime/device acceptance:** Identical publisher schema and passing candidate validators do not establish signature verification, publisher trust, production broker enforcement, atomic install/rollback, sandbox isolation, native Diagnostics storage/publication or physical-device acceptance.

### Exact Device 2 evidence

- Source/test head: \`4f3fd5c9b13fdf7d6fa85cbff5b1fb68fc99c219\`.
- CI #310 [52053151834](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52053151834): **SUCCESS — 154 passed, 0 failed, 0 skipped**.
- D2-05 strict ZIP local-area gap rejection and exact package boundaries; D2-07/D2-08 opaque \`javascript:\` and \`data:\` URI rejection in validator and simulated publisher; nine negative manifest cases; D2-09 provenance records and unchanged reproducible package digests.
- Current implementation branch / PR #4 head: \`e3510addf535f24ccbf06615f3d145d9f458dd73\`, open/draft/unmerged. Compare from tested source/test head to current PR head contains documentation/provenance updates only.
- Immutable contract candidate remains \`0.2.0-draft\`, Host API \`1.1.0\`, owner acceptance false, production pin false.

### Decision and blockers

**Device 2 consumer review disposition: TECHNICAL RESPONSE SUPPLIED; MATCHED READINESS NOT READY.** Device 1's latest coordination ledger still records the consumer review and explicit owner acceptance as pending. Device 1 must read back and reconcile this response. No contract migration, production pin, Device 1 source edit, merge, signing, trust enrolment, APK build/install, release or deployment is performed. Keep the Device 1 0.1.0-draft baseline unchanged until the owner explicitly accepts a reconciled immutable candidate and both devices complete exact-pin cross-consumer tests.



## Latest Device 2 handoff pointer — H-0005 / 28 December 2026

- Current Device 2 source/test head: `52e9c9e27738492019c20918807de096bb0ce168`.
- Exact-head CI #350 [52201500704](https://github.com/PeareMichael/Syntax-plugin-foundation/actions/runs/52201500704): **169 passed, 0 failed, 0 skipped**.
- Latest producer addendum: [H-0005](SM01_DEVICE2_PLUGIN_READY_HANDOFF_H0005_2026-12-28.md).
- Latest audit: [publisher binding and diagnostics aggregate hardening](../audits/REPORT_PUBLISHER_BINDING_AND_DIAGNOSTICS_AGGREGATES_2026-12-28.md).
- Matched readiness remains **NOT READY**; Device 1 consumer acknowledgement/owner decision, accepted API/package profile and host test route remain outstanding. PR #4 remains draft/open/unmerged; SM-02 remains HOLD.


## Fresh Device 1 host re-audit pointer — 28 December 2026

- Live Device 1 PR #27 head re-read: `13510f5343a0b4947dfcd2e1f3163f64126e5e84`; PR remains open/draft/unmerged. PR #20 remains open/draft/unmerged at `7edd3331473f76f55c4aa02b848b81b4951a19e8`.
- Current host contract/capability catalogue remain `0.1.0-draft` / API `1.0.0`; no Diagnostics method or capability exists in the contract, catalogue, broker or handler registry.
- Read-only audit: [DEVICE1_HOST_CONTRACT_REAUDIT_2026-12-28.md](../audits/DEVICE1_HOST_CONTRACT_REAUDIT_2026-12-28.md).
- Updated matched readiness JSON records the exact Device 1 file blobs and remains **NOT_READY**.
- H-0005 is the current Device 2 producer addendum. Owner/Device 1 acknowledgement and accepted contract/package profile plus real host test route remain outstanding. No speculative integration; SM-02 remains HOLD.
